import CoreLocation
import ExpoModulesCore
import MapKit

/** Apple Maps place search: as-you-type suggestions (places, landmarks, addresses) and full postal addresses. */
public class FiLogPlacesModule: Module {
  private var completer: PlacesCompleter?

  public func definition() -> ModuleDefinition {
    Name("FiLogPlaces")

    AsyncFunction("complete") { (query: String, near: [String: Double]?, promise: Promise) in
      if self.completer == nil { self.completer = PlacesCompleter() }
      self.completer?.complete(query: query, near: near) { promise.resolve($0) }
    }.runOnQueue(.main)

    AsyncFunction("resolve") { (id: String, locale: String?, promise: Promise) in
      guard let completion = self.completer?.completion(for: id) else { promise.resolve(nil); return }
      MKLocalSearch(request: MKLocalSearch.Request(completion: completion)).start { response, _ in
        guard let item = response?.mapItems.first else { promise.resolve(nil); return }
        let name = item.name ?? completion.title
        // Search results come in the iPhone's language; the address is looked up again in the app's language.
        guard let location = item.placemark.location else { promise.resolve(PlaceFormat.place(item.placemark, name: name)); return }
        PlaceFormat.geocode(location, locale: locale) { placemark in
          var place = PlaceFormat.place(placemark ?? item.placemark, name: name)
          place["latitude"] = location.coordinate.latitude
          place["longitude"] = location.coordinate.longitude
          promise.resolve(place)
        }
      }
    }.runOnQueue(.main)

    AsyncFunction("reverse") { (latitude: Double, longitude: Double, locale: String?, promise: Promise) in
      PlaceFormat.geocode(CLLocation(latitude: latitude, longitude: longitude), locale: locale) { placemark in
        guard let placemark else { promise.resolve(nil); return }
        var place = PlaceFormat.place(placemark, name: placemark.areasOfInterest?.first ?? placemark.name)
        // Keep the exact point the user chose, not the placemark's centre.
        place["latitude"] = latitude
        place["longitude"] = longitude
        promise.resolve(place)
      }
    }.runOnQueue(.main)
  }
}

enum PlaceFormat {
  /** Reverse geocoding with place names in the given language (e.g. "vi_VN": Hà Nội, "ko_KR": 하노이). */
  static func geocode(_ location: CLLocation, locale: String?, done: @escaping (CLPlacemark?) -> Void) {
    CLGeocoder().reverseGeocodeLocation(location, preferredLocale: locale.map { Locale(identifier: $0) }) { placemarks, _ in
      done(placemarks?.first)
    }
  }

  static func place(_ placemark: CLPlacemark, name: String?) -> [String: Any] {
    var result: [String: Any] = [
      "latitude": placemark.location?.coordinate.latitude ?? 0,
      "longitude": placemark.location?.coordinate.longitude ?? 0,
    ]
    let address = format(placemark)
    if let name = name?.trimmingCharacters(in: .whitespacesAndNewlines), !name.isEmpty { result["name"] = name }
    if let address, !address.isEmpty { result["address"] = address }
    if let city = placemark.locality ?? placemark.administrativeArea { result["city"] = city }
    if let province = placemark.administrativeArea ?? placemark.locality { result["province"] = province }
    if let country = placemark.country { result["country"] = country }
    return result
  }

  /** The full address on one line, most precise first: house number and street, ward, district, city, province, country. */
  static func format(_ placemark: CLPlacemark) -> String? {
    let street = [placemark.subThoroughfare, placemark.thoroughfare].compactMap { $0 }.joined(separator: " ")
    var seen = Set<String>()
    let parts = [street, placemark.subLocality, placemark.subAdministrativeArea, placemark.locality, placemark.administrativeArea, placemark.country]
      .compactMap { $0?.trimmingCharacters(in: .whitespaces) }
      .filter { !$0.isEmpty && seen.insert($0.lowercased()).inserted }
    return parts.isEmpty ? nil : parts.joined(separator: ", ")
  }
}

/** Wraps MKLocalSearchCompleter's delegate callbacks as one answer per query; a newer query answers the older one with nothing. */
final class PlacesCompleter: NSObject, MKLocalSearchCompleterDelegate {
  private let completer = MKLocalSearchCompleter()
  private var pending: (([[String: Any]]) -> Void)?
  private var generation = 0
  private var completions: [String: MKLocalSearchCompletion] = [:]

  override init() {
    super.init()
    completer.delegate = self
    completer.resultTypes = [.address, .pointOfInterest]
  }

  func completion(for id: String) -> MKLocalSearchCompletion? { completions[id] }

  func complete(query: String, near: [String: Double]?, answer: @escaping ([[String: Any]]) -> Void) {
    finish([])
    let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty else { answer([]); return }
    if let lat = near?["latitude"], let lon = near?["longitude"],
       CLLocationCoordinate2DIsValid(CLLocationCoordinate2D(latitude: lat, longitude: lon)) {
      let span = MKCoordinateSpan(latitudeDelta: min(near?["latitudeDelta"] ?? 2, 60), longitudeDelta: min(near?["longitudeDelta"] ?? 2, 60))
      completer.region = MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: lat, longitude: lon), span: span)
    }
    generation += 1
    let current = generation
    pending = answer
    if completer.queryFragment == trimmed && !completer.isSearching {
      completerDidUpdateResults(completer)
    } else {
      completer.queryFragment = trimmed
    }
    DispatchQueue.main.asyncAfter(deadline: .now() + 4) { [weak self] in
      if self?.generation == current { self?.finish([]) }
    }
  }

  func completerDidUpdateResults(_ completer: MKLocalSearchCompleter) {
    guard pending != nil else { return }
    var ids: [String: MKLocalSearchCompletion] = [:]
    let results: [[String: Any]] = completer.results.prefix(8).enumerated().map { index, item in
      let id = "\(generation)-\(index)"
      ids[id] = item
      return ["id": id, "title": item.title, "subtitle": item.subtitle]
    }
    completions = ids
    finish(results)
  }

  func completer(_ completer: MKLocalSearchCompleter, didFailWithError error: Error) { finish([]) }

  private func finish(_ results: [[String: Any]]) {
    let answer = pending
    pending = nil
    answer?(results)
  }
}
