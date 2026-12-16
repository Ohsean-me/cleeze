import SwiftUI
import UIKit

/// The CSS colour variables of the web game (light / dark, plus the capsule-machine themes and shelf skins).
struct Look {
    var bg: UIColor, panel: UIColor, ink: UIColor, soft: UIColor, acc: UIColor, accInk: UIColor
    var line: UIColor, slot: UIColor, slotHole: UIColor, peg: UIColor
    var keyboard = false
    var night = false

    static func make(theme: String, dark: Bool) -> Look {
        func c(_ l: String, _ d: String) -> UIColor { UIColor(hex: dark ? d : l) }
        var L = Look(bg: c("#ffe1ec", "#2b1832"), panel: c("#fffaf4", "#3b2345"), ink: c("#4b2a3b", "#ffeaf3"), soft: c("#9a6781", "#d8a7c2"),
                     acc: UIColor(hex: "#ff5592"), accInk: .white, line: c("#f4c6d8", "#5a3a63"), slot: c("#f6e6d6", "#2a1931"),
                     slotHole: c("#ead3bd", "#3e2747"), peg: c("#ddd0f1", "#4a3d60"))
        switch theme {
        case "mint": L.bg = c("#d6f5ea", "#173029"); L.line = c("#b2e6d3", "#2d5a4c")
        case "lav": L.bg = c("#ebe0ff", "#251b3d"); L.line = c("#d3c1f7", "#4a3b6b")
        case "sky": L.bg = c("#dcefff", "#15263b"); L.line = c("#b8dcfa", "#2c4766")
        case "lemon": L.bg = c("#fff6c9", "#332c12"); L.line = c("#f5e391", "#5c5124")
        case "keyboard":
            L.bg = c("#e4e0ea", "#1f1c26"); L.panel = c("#f7f5fa", "#2b2734"); L.line = c("#cbc4d6", "#3b3546"); L.slot = c("#dcd6e4", "#24202c")
            L.keyboard = true
        case "night":
            L.bg = UIColor(hex: "#1d1838"); L.panel = UIColor(hex: "#2c2550"); L.ink = UIColor(hex: "#fdf2ff"); L.soft = UIColor(hex: "#b9a9e0")
            L.line = UIColor(hex: "#463b78"); L.slot = UIColor(hex: "#3a3266"); L.night = true
        default: break
        }
        return L
    }
}

extension Color {
    init(_ u: UIColor) { self.init(uiColor: u) }
    init(hex: String) { self.init(uiColor: UIColor(hex: hex)) }
}

enum Fonts {
    static func jua(_ s: CGFloat) -> Font { .custom("Jua-Regular", size: s) }
    static func dodum(_ s: CGFloat) -> Font { .custom("GowunDodum-Regular", size: s) }
    static func plex(_ s: CGFloat) -> Font { .custom("IBMPlexSansKR-Medium", size: s) }
    static func gothic(_ s: CGFloat) -> Font { .custom("GothicA1-Medium", size: s) }
    static func uiJua(_ s: CGFloat) -> UIFont { UIFont(name: "Jua-Regular", size: s) ?? .systemFont(ofSize: s, weight: .bold) }
}
