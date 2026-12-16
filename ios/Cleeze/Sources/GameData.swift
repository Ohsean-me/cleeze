import UIKit

/// Everything exported from the web game by tools/export-assets.cjs (Game/data.json + Game/beads + Game/masks + Game/sounds).
struct Pic {
    let name: String
    let w: Int
    let h: Int
    let cells: [Int]      // palette index per cell, -1 = empty space (not part of the picture)
    var cyc: Bool = false // colour-cycle level
    var hd: Bool = false  // hard (outlined) level
}

struct Prize {
    let k: String
    let n: String
    let t: String      // style, put, done, lift, theme, shelf, effect, secret
    let label: String
    let tier: String   // nor, rare, sp, leg
    let c: String?     // swatch colour (theme / shelf)
    let i: Int?        // secret picture index
}

struct SoundBundle {
    let puts: [String]
    let done: [String]
    let lift: [String: String]?   // put sound -> its pick-up sound (special beads); nil = ordinary beads pick freely
}

final class GameData {
    static let shared = GameData()

    var pal: [(name: String, hex: String)] = []
    var palColor: [UIColor] = []
    var bgc: [UIColor] = []      // background (answer) colour of a spot
    var sock: [UIColor] = []     // empty-spot socket colour
    var patterns: [Pic] = []
    var secrets: [Pic] = []
    var msg: [String: String] = [:]
    var styles: [(k: String, n: String, fam: String)] = []
    var puts: [(String, String)] = []
    var dones: [(String, String)] = []
    var lifts: [(String, String)] = []
    var liftName: [String: String] = [:]
    var bundle: [String: SoundBundle] = [:]
    var fam: [String: String] = [:]
    var free: Set<String> = []
    var themes: [(k: String, n: String, c: String)] = []
    var shelves: [(k: String, n: String, c: String)] = []
    var effects: [(String, String)] = []
    var placed: [(String, String)] = []
    var prizes: [Prize] = []
    var odds: [(String, Int)] = []
    var tierInfo: [String: (String, String)] = [:]
    var brSet: [String] = []

    private init() { load() }

    static func gameURL(_ sub: String) -> URL? {
        Bundle.main.url(forResource: "Game", withExtension: nil)?.appendingPathComponent(sub)
    }

    private func load() {
        guard let url = GameData.gameURL("data.json"), let raw = try? Data(contentsOf: url),
              let o = try? JSONSerialization.jsonObject(with: raw) as? [String: Any] else {
            print("Cleeze: data.json missing"); return
        }
        let arr = { (k: String) -> [[Any]] in (o[k] as? [[Any]]) ?? [] }
        pal = arr("pal").map { ($0[0] as? String ?? "", $0[1] as? String ?? "#000000") }
        palColor = pal.map { UIColor(hex: $0.hex) }
        bgc = ((o["bgc"] as? [String]) ?? []).map { UIColor(css: $0) }
        sock = ((o["sock"] as? [String]) ?? []).map { UIColor(css: $0) }
        func pics(_ k: String) -> [Pic] {
            ((o[k] as? [[String: Any]]) ?? []).map { p in
                let d = (p["d"] as? String) ?? ""
                let cells = d.unicodeScalars.map { $0 == "." ? -1 : Int($0.value) - 97 }
                return Pic(name: p["n"] as? String ?? "", w: p["w"] as? Int ?? 1, h: p["h"] as? Int ?? 1, cells: cells,
                           cyc: (p["cy"] as? Int ?? 0) != 0, hd: (p["hd"] as? Int ?? 0) != 0)
            }
        }
        patterns = pics("patterns")
        secrets = pics("secrets")
        msg = (o["msg"] as? [String: String]) ?? [:]
        styles = arr("styles").map { ($0[0] as? String ?? "", $0[1] as? String ?? "", $0[2] as? String ?? "n") }
        puts = arr("puts").map { ($0[0] as? String ?? "", $0[1] as? String ?? "") }
        dones = arr("dones").map { ($0[0] as? String ?? "", $0[1] as? String ?? "") }
        lifts = arr("lifts").map { ($0[0] as? String ?? "", $0[1] as? String ?? "") }
        liftName = (o["liftName"] as? [String: String]) ?? [:]
        for (f, b) in (o["bundle"] as? [String: [String: Any]]) ?? [:] {
            bundle[f] = SoundBundle(puts: b["puts"] as? [String] ?? [], done: b["done"] as? [String] ?? [], lift: b["lift"] as? [String: String])
        }
        fam = (o["fam"] as? [String: String]) ?? [:]
        free = Set((o["free"] as? [String]) ?? [])
        themes = arr("themes").map { ($0[0] as? String ?? "", $0[1] as? String ?? "", $0[2] as? String ?? "#ffffff") }
        shelves = arr("shelves").map { ($0[0] as? String ?? "", $0[1] as? String ?? "", $0[2] as? String ?? "#ffffff") }
        effects = arr("effects").map { ($0[0] as? String ?? "", $0[1] as? String ?? "") }
        placed = arr("placed").map { ($0[0] as? String ?? "", $0[1] as? String ?? "") }
        prizes = ((o["prizes"] as? [[String: Any]]) ?? []).map { p in
            Prize(k: p["k"] as? String ?? "", n: p["n"] as? String ?? "", t: p["t"] as? String ?? "", label: p["label"] as? String ?? "",
                  tier: p["tier"] as? String ?? "nor", c: p["c"] as? String, i: p["i"] as? Int)
        }
        odds = arr("odds").map { ($0[0] as? String ?? "", $0[1] as? Int ?? 0) }
        for (k, v) in (o["tier"] as? [String: [String]]) ?? [:] where v.count >= 2 { tierInfo[k] = (v[0], v[1]) }
        brSet = (o["brSet"] as? [String]) ?? []
    }

    // MARK: lookups
    func famOf(_ st: String) -> String { styles.first { $0.k == st }?.fam ?? "n" }
    func isKC(_ st: String) -> Bool { famOf(st) == "kc" }
    func styleName(_ st: String) -> String { styles.first { $0.k == st }?.n ?? "동글 광택" }
    func name(_ list: [(String, String)], _ k: String) -> String { list.first { $0.0 == k }?.1 ?? k }
    var groupSecret: Int { secrets.firstIndex { $0.name == "브레인롯 단체사진" } ?? -1 }
    func brLevels() -> [Int] { patterns.enumerated().compactMap { brSet.contains($0.element.name) ? $0.offset + 1 : nil } }

    // MARK: images
    private var imgCache: [String: UIImage] = [:]
    private var tintCache: [String: UIImage] = [:]

    /// bead sprite, drawn by the game's own canvas code: canvas = ceil(48*2.2+2) = 108 px for radius 48
    func bead(_ st: String, _ ci: Int, placed: String? = nil) -> UIImage? {
        let key = placed.map { "\(st)_\(ci)_\($0)" } ?? "\(st)_\(ci)"
        if let i = imgCache[key] { return i }
        guard let url = GameData.gameURL("beads/\(key).png"), let im = UIImage(contentsOfFile: url.path) else { return nil }
        imgCache[key] = im
        return im
    }
    /// empty-spot shape of a design, filled with a colour
    func mask(_ st: String, _ color: UIColor) -> UIImage? {
        let key = st + color.hexKey
        if let i = tintCache[key] { return i }
        let base: UIImage
        if let i = imgCache["mask_" + st] { base = i } else {
            guard let url = GameData.gameURL("masks/\(st).png"), let im = UIImage(contentsOfFile: url.path) else { return nil }
            imgCache["mask_" + st] = im; base = im
        }
        let r = UIGraphicsImageRenderer(size: base.size, format: { let f = UIGraphicsImageRendererFormat(); f.scale = base.scale; return f }())
        let out = r.image { ctx in
            base.draw(at: .zero)
            color.setFill()
            ctx.fill(CGRect(origin: .zero, size: base.size), blendMode: .sourceIn)
        }
        tintCache[key] = out
        return out
    }
    static let spriteR: CGFloat = 48
    static let spriteSize: CGFloat = 108   // ceil(48*2.2+2)
}

extension UIColor {
    convenience init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        if s.count == 3 { s = s.map { "\($0)\($0)" }.joined() }
        let n = UInt32(s, radix: 16) ?? 0
        self.init(red: CGFloat((n >> 16) & 255) / 255, green: CGFloat((n >> 8) & 255) / 255, blue: CGFloat(n & 255) / 255, alpha: 1)
    }
    /// "rgb(1,2,3)" / "rgba(1,2,3,.5)" / "#abc"
    convenience init(css: String) {
        if css.hasPrefix("#") { self.init(hex: css); return }
        let nums = css.replacingOccurrences(of: "rgba(", with: "").replacingOccurrences(of: "rgb(", with: "").replacingOccurrences(of: ")", with: "")
            .split(separator: ",").map { Double($0.trimmingCharacters(in: .whitespaces)) ?? 0 }
        let a = nums.count > 3 ? nums[3] : 1
        self.init(red: CGFloat((nums.count > 0 ? nums[0] : 0) / 255), green: CGFloat((nums.count > 1 ? nums[1] : 0) / 255),
                  blue: CGFloat((nums.count > 2 ? nums[2] : 0) / 255), alpha: CGFloat(a))
    }
    var hexKey: String {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        getRed(&r, green: &g, blue: &b, alpha: &a)
        return String(format: "%02x%02x%02x%02x", Int(r * 255), Int(g * 255), Int(b * 255), Int(a * 255))
    }
    /// game's shade(): a<0 towards black, a>0 towards white
    func shade(_ a: CGFloat) -> UIColor {
        var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, al: CGFloat = 0
        getRed(&r, green: &g, blue: &b, alpha: &al)
        let t: CGFloat = a < 0 ? 0 : 1, p = abs(a)
        return UIColor(red: r + (t - r) * p, green: g + (t - g) * p, blue: b + (t - b) * p, alpha: al)
    }
}
