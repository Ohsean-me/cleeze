import SwiftUI
import UIKit
import PhotosUI
import AVFoundation

// MARK: class collection: finished classes + legendary pictures; tap one to see it drawn with the bead design you used
struct ClassesView: View {
    @EnvironmentObject var game: Game
    @State private var pop: (kind: String, k: Int)? = nil
    var body: some View {
        let L = game.look, D = GameData.shared
        let list = game.cleared.sorted()
        let own = D.secrets.indices.filter { game.has("sec:\($0)") }
        Overlay(close: { game.classesOpen = false }) {
            Card {
                VStack(spacing: 0) {
                    Text("클래스 컬렉션 \(list.isEmpty ? "" : "\(list.count)개")").font(Fonts.jua(28)).foregroundColor(Color(L.ink)).padding(.bottom, 12)
                    ScrollView {
                        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 3), spacing: 10) {
                            if list.isEmpty {
                                Text("아직 깬 클래스가 없어!\n판을 완성하면 여기 하나씩 모여 ✨").font(Fonts.dodum(16)).foregroundColor(Color(L.soft))
                                    .multilineTextAlignment(.center).lineSpacing(6).padding(.vertical, 20).gridCellColumns(3)
                            }
                            ForEach(list, id: \.self) { k in
                                let P = D.patterns[(k - 1) % max(1, D.patterns.count)]
                                ColCell(top: AnyView(PicImage(w: P.w, h: P.h, cells: P.cells, style: "gloss", px: 110)), title: "클래스 \(k)", sub: P.name) { game.ui(); pop = ("lv", k) }
                            }
                            if !own.isEmpty {
                                Text("전설 도안 ✦").font(Fonts.jua(18)).foregroundColor(Color(L.ink)).padding(.top, 10).gridCellColumns(3)
                                ForEach(own, id: \.self) { i in
                                    let P = D.secrets[i]
                                    ColCell(top: AnyView(PicImage(w: P.w, h: P.h, cells: P.cells, style: "gloss", px: 110)), title: (game.clearedSt["s\(i)"] != nil ? "✓ " : "") + P.name, sub: nil) { game.ui(); pop = ("sec", i) }
                                }
                            }
                        }
                    }
                    .frame(maxHeight: UIScreen.main.bounds.height * 0.62)
                    Button("닫기") { game.classesOpen = false }.buttonStyle(PillButton(kind: .pri)).padding(.top, 12)
                }
            }
        }
        .overlay { if let p = pop { ClassPop(kind: p.kind, k: p.k) { pop = nil } } }
    }
}

struct ColCell: View {
    @EnvironmentObject var game: Game
    let top: AnyView
    let title: String
    let sub: String?
    let action: () -> Void
    var body: some View {
        let L = game.look
        Button(action: action) {
            VStack(spacing: 4) {
                top.aspectRatio(1, contentMode: .fit)
                Text(title).font(Fonts.jua(15)).foregroundColor(Color(L.ink)).lineLimit(1).minimumScaleFactor(0.7)
                if let s = sub { Text(s).font(Fonts.dodum(11)).foregroundColor(Color(L.soft)).lineLimit(1) }
            }
            .padding(8)
            .background(RoundedRectangle(cornerRadius: 16).fill(Color(L.panel)))
            .overlay(RoundedRectangle(cornerRadius: 16).stroke(Color(L.line), lineWidth: 2))
        }
        .buttonStyle(.plain)
    }
}

struct ClassPop: View {
    @EnvironmentObject var game: Game
    let kind: String, k: Int
    let close: () -> Void
    var body: some View {
        let L = game.look, D = GameData.shared
        let P = kind == "lv" ? D.patterns[(k - 1) % max(1, D.patterns.count)] : D.secrets[k]
        let st = kind == "lv" ? game.clearedSt["\(k)"] : game.clearedSt["s\(k)"]
        let use = st.flatMap { s in D.styles.contains { $0.k == s } ? s : nil } ?? "gloss"
        Overlay(close: close) {
            Card {
                VStack(spacing: 8) {
                    Text(kind == "lv" ? "클래스 \(k)" : "전설 도안").font(Fonts.dodum(13)).foregroundColor(Color(L.soft))
                    Text(P.name).font(Fonts.jua(28)).foregroundColor(Color(L.ink))
                    PicImage(w: P.w, h: P.h, cells: P.cells, style: use, px: 600, background: false).frame(maxWidth: 300, maxHeight: 300)
                        .padding(8).background(RoundedRectangle(cornerRadius: 14).fill(Color(L.slot)))
                    Text(kind == "sec" && st == nil ? "아직 안 깬 전설 도안이야. 도전해 봐!" : (D.msg[P.name] ?? "한 알 한 알 다 채웠어!"))
                        .font(Fonts.plex(16)).foregroundColor(Color(L.ink)).multilineTextAlignment(.center).frame(maxWidth: 340)
                    HStack(spacing: 8) {
                        if kind == "sec" { Button("해보기") { close(); game.classesOpen = false; game.playSecret(k) }.buttonStyle(PillButton(kind: .mint)) }
                        Button("닫기") { game.ui(); close() }.buttonStyle(PillButton(kind: .pri))
                    }
                    .padding(.top, 8)
                }
                .frame(maxWidth: .infinity)
            }
        }
    }
}

// MARK: photo collection: finished photo boards
struct PhotosView: View {
    @EnvironmentObject var game: Game
    @State private var big: ColItem? = nil
    var body: some View {
        let L = game.look, list = game.collection()
        Overlay(close: { game.photosOpen = false }) {
            Card {
                VStack(spacing: 0) {
                    Text("사진 컬렉션 \(list.isEmpty ? "" : "\(list.count)개")").font(Fonts.jua(28)).foregroundColor(Color(L.ink)).padding(.bottom, 12)
                    if let it = big {
                        PicImage(w: it.w, h: it.h, cells: it.c, style: game.style, px: 600).frame(maxWidth: 320)
                        Text("\(fmt(it.t)) · \(it.w)×\(it.h)").font(Fonts.dodum(15)).foregroundColor(Color(L.ink)).padding(.vertical, 8)
                        Button("목록으로") { big = nil }.buttonStyle(PillButton())
                    } else if list.isEmpty {
                        Text("아직 비어 있어!\n사진으로 도안 만들어서 완성하면 여기 모여 ✨").font(Fonts.dodum(16)).foregroundColor(Color(L.soft)).multilineTextAlignment(.center).lineSpacing(6).padding(.vertical, 20)
                    } else {
                        ScrollView {
                            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 3), spacing: 10) {
                                ForEach(Array(list.enumerated()), id: \.offset) { _, it in
                                    ColCell(top: AnyView(PicImage(w: it.w, h: it.h, cells: it.c, style: game.style, px: 120)), title: fmt(it.t), sub: nil) { game.ui(); big = it }
                                }
                            }
                        }
                        .frame(maxHeight: UIScreen.main.bounds.height * 0.6)
                    }
                    Button("닫기") { game.photosOpen = false }.buttonStyle(PillButton(kind: .pri)).padding(.top, 12)
                }
            }
        }
    }
    func fmt(_ t: Double) -> String {
        let d = Date(timeIntervalSince1970: t / 1000), c = Calendar.current.dateComponents([.year, .month, .day], from: d)
        return "\(c.year ?? 0).\(c.month ?? 0).\(c.day ?? 0)"
    }
}

// MARK: photo -> bead pattern (all on the phone, nothing uploaded)
struct PhotoMakerView: View {
    @EnvironmentObject var game: Game
    @State private var item: PhotosPickerItem? = nil
    @State private var img: UIImage? = nil
    @State private var N: Double = 28
    @State private var K: Double = 10
    @State private var Hc: Double = 6
    @State private var pat: Pic? = nil
    var body: some View {
        let L = game.look
        Overlay(close: { game.photoMakerOpen = false }) {
            Card {
                VStack(alignment: .leading, spacing: 8) {
                    Text("사진 → 비즈 도안").font(Fonts.jua(28)).foregroundColor(Color(L.ink))
                    PhotosPicker(selection: $item, matching: .images) {
                        Text(img == nil ? "사진 고르기" : "다른 사진 고르기").font(Fonts.jua(17)).foregroundColor(Color(L.ink))
                            .frame(maxWidth: .infinity).padding(18)
                            .background(RoundedRectangle(cornerRadius: 20).strokeBorder(Color(L.line), style: StrokeStyle(lineWidth: 3, dash: [8, 5])))
                    }
                    ZStack {
                        RoundedRectangle(cornerRadius: 18).fill(Color(L.peg).opacity(0.5))
                        if let p = pat { PicImage(w: p.w, h: p.h, cells: p.cells, style: game.style, px: 340).frame(maxWidth: 340).padding(8) }
                        else { Text("사진을 고르면 여기에 도안이 보여").font(Fonts.dodum(15)).foregroundColor(Color(L.soft)) }
                    }
                    .frame(minHeight: 120)
                    slider("판 크기", "\(Int(N))칸", $N, 16...48, 2)
                    slider("색 개수", "\(Int(K))색", $K, 3...16, 1)
                    slider("비즈 뭉침", "\(Int(Hc))", $Hc, 2...12, 1)
                    Text("사진은 이 기기 안에서만 변환되고 어디에도 올라가지 않아.").font(Fonts.dodum(13)).foregroundColor(Color(L.soft))
                    HStack {
                        Spacer()
                        Button("닫기") { game.ui(); game.photoMakerOpen = false }.buttonStyle(PillButton())
                        Button("이 그림으로 시작!") { if let p = pat { game.photoMakerOpen = false; game.playPhoto(p, clump: Int(Hc)) } }
                            .buttonStyle(PillButton(kind: .pri)).disabled(pat == nil).opacity(pat == nil ? 0.4 : 1)
                    }
                    .padding(.top, 6)
                }
            }
        }
        .onChange(of: item) { it in
            guard let it = it else { return }
            it.loadTransferable(type: Data.self) { r in
                if case .success(let d?) = r, let u = UIImage(data: d) {
                    DispatchQueue.main.async { img = u; game.snd.magic(); remake() }
                } else { DispatchQueue.main.async { game.toast("사진을 못 읽었어. 다른 사진으로 해볼래?") } }
            }
        }
    }
    func slider(_ n: String, _ v: String, _ b: Binding<Double>, _ r: ClosedRange<Double>, _ step: Double) -> some View {
        VStack(spacing: 4) {
            HStack { Text(n).font(Fonts.dodum(16)); Text(v).font(Fonts.jua(16)); Spacer() }.foregroundColor(Color(game.look.ink))
            Slider(value: b, in: r, step: step, onEditingChanged: { e in if !e { remake() } }).tint(Color(game.look.acc))
        }
    }
    func remake() { if let i = img { pat = PhotoConvert.convert(i, N: Int(N), K: Int(K)) } }
}

enum PhotoConvert {
    static func lab(_ r: Double, _ g: Double, _ b: Double) -> (Double, Double, Double) {
        func lin(_ v: Double) -> Double { let v = v / 255; return v > 0.04045 ? pow((v + 0.055) / 1.055, 2.4) : v / 12.92 }
        let R = lin(r), G = lin(g), B = lin(b)
        var x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883
        func f(_ t: Double) -> Double { t > 0.008856 ? cbrt(t) : 7.787 * t + 16.0 / 116 }
        x = f(x); y = f(y); z = f(z)
        return (116 * y - 16, 500 * (x - y), 200 * (y - z))
    }
    static var palLab: [(Double, Double, Double)] = GameData.shared.pal.map { p in
        let c = UIColor(hex: p.hex); var r: CGFloat = 0, g: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
        c.getRed(&r, green: &g, blue: &b, alpha: &a)
        return lab(Double(r) * 255, Double(g) * 255, Double(b) * 255)
    }
    static func nearest(_ l: (Double, Double, Double), _ allow: [Int]) -> Int {
        var best = allow.first ?? 0, bd = Double.greatestFiniteMagnitude
        for i in allow { let q = palLab[i]; let d = pow(l.0 - q.0, 2) + pow(l.1 - q.1, 2) + pow(l.2 - q.2, 2); if d < bd { bd = d; best = i } }
        return best
    }
    /// centre square of the photo, N x N cells, the K most used palette colours
    static func convert(_ img: UIImage, N: Int, K: Int) -> Pic {
        let M = 4, T = N * M
        let s = min(img.size.width, img.size.height)
        let fmt = UIGraphicsImageRendererFormat(); fmt.scale = 1
        let small = UIGraphicsImageRenderer(size: CGSize(width: T, height: T), format: fmt).image { ctx in
            UIColor.white.setFill(); ctx.fill(CGRect(x: 0, y: 0, width: T, height: T))
            let k = CGFloat(T) / s
            img.draw(in: CGRect(x: -(img.size.width - s) / 2 * k, y: -(img.size.height - s) / 2 * k, width: img.size.width * k, height: img.size.height * k))
        }
        guard let cg = small.cgImage else { return Pic(name: "내 사진", w: 1, h: 1, cells: [0]) }
        var px = [UInt8](repeating: 0, count: T * T * 4)
        let cs = CGColorSpaceCreateDeviceRGB()
        if let c = CGContext(data: &px, width: T, height: T, bitsPerComponent: 8, bytesPerRow: T * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) {
            c.draw(cg, in: CGRect(x: 0, y: 0, width: T, height: T))
        }
        let all = Array(0..<GameData.shared.pal.count)
        var labs: [(Double, Double, Double)] = [], cnt = [Int](repeating: 0, count: all.count)
        for y in 0..<N { for x in 0..<N {
            var r = 0.0, g = 0.0, b = 0.0
            for j in 0..<M { for i in 0..<M { let k = ((y * M + j) * T + x * M + i) * 4; r += Double(px[k]); g += Double(px[k + 1]); b += Double(px[k + 2]) } }
            let n = Double(M * M), l = lab(r / n, g / n, b / n)
            labs.append(l); cnt[nearest(l, all)] += 1
        } }
        let keep = Array(all.filter { cnt[$0] > 0 }.sorted { cnt[$0] > cnt[$1] }.prefix(K))
        return Pic(name: "내 사진", w: N, h: N, cells: labs.map { nearest($0, keep) })
    }
}

// MARK: aegyo judge (replaces watching an ad): mic pitch, or type it
struct AegyoView: View {
    @EnvironmentObject var game: Game
    @State private var face = "judge"      // judge, listen, yes, no
    @State private var msg = "칸을 늘리고 싶으면 애교 한 번 부려봐! 귀여우면 통과야."
    @State private var heard = ""
    @State private var typed = ""
    @State private var listening = false
    @StateObject private var mic = MicJudge()
    var body: some View {
        let L = game.look
        Overlay(close: close) {
            Card {
                VStack(spacing: 8) {
                    Text("애교 심사").font(Fonts.jua(34)).foregroundColor(Color(L.acc))
                    JudgeFace(state: face).frame(width: 110, height: 110).padding(.vertical, 4)
                    Text(msg).font(Fonts.dodum(16)).foregroundColor(Color(L.ink)).multilineTextAlignment(.center)
                    Text(heard).font(Fonts.jua(20)).foregroundColor(Color(L.acc)).frame(minHeight: 24)
                    Button(listening ? "듣고 있어…" : "마이크로 애교 부리기") { micGo() }.buttonStyle(PillButton(kind: .pri)).disabled(listening)
                    HStack(spacing: 8) {
                        TextField("마이크가 안 되면 여기에 애교를 써줘", text: $typed).font(Fonts.dodum(16)).padding(.horizontal, 14).frame(minHeight: 44)
                            .background(Capsule().fill(Color(L.panel))).overlay(Capsule().stroke(Color(L.line), lineWidth: 2))
                            .onSubmit { send() }
                        Button("심사받기") { send() }.buttonStyle(PillButton())
                    }
                    .padding(.top, 4)
                    Text("목소리는 이 폰 안에서 높낮이만 재고 저장하지 않아.").font(Fonts.dodum(13)).foregroundColor(Color(L.soft))
                    Button("닫기") { close() }.buttonStyle(PillButton())
                }
                .frame(maxWidth: .infinity)
            }
        }
    }
    func close() { mic.stop(); game.aegyoOpen = false }
    func send() {
        let t = typed.trimmingCharacters(in: .whitespaces)
        guard !t.isEmpty else { return }
        heard = t; judge(t)
    }
    /// typed aegyo: cute endings / pleading words score points (same rule as the web game's offline judge)
    func judge(_ t: String) {
        face = "listen"; msg = "심사 중…"
        let re = try? NSRegularExpression(pattern: "[잉웅용쪄쭁뿌냥힝앙똥쥬죠욤찡뾰]|[~♡♥]|해조|해줘|주세|제발|부탁|오빠|언니|우쭈")
        let cute = re?.numberOfMatches(in: t, range: NSRange(t.startIndex..., in: t)) ?? 0
        let score = min(100, cute * 22 + min(30, t.count * 2))
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { verdict(score >= 60, score, score >= 60 ? "으앙 너무 귀엽잖아!" : "음… 애교가 살짝 부족해!") }
    }
    func micGo() {
        Sound.shared.start()
        listening = true; face = "listen"; msg = "듣고 있어… 3초 동안 애교!"
        mic.listen { result in
            listening = false
            guard let res = result else { face = "judge"; msg = "여기선 마이크를 못 써. 글로 애교 부려줘!"; return }
            let (loud, avg, sd) = res
            let a: Double = loud > 0.15 ? 30 : 0
            let b: Double = max(0, (avg - 180) / 4)
            let c: Double = min(30, sd / 3)
            let score = Int(min(100, a + b + c).rounded())
            verdict(score >= 60, score, score >= 60 ? "목소리 톤이 완전 뽀짝했어!" : loud < 0.15 ? "소리가 너무 작아… 더 크게 귀엽게!" : "조금 더 높고 통통 튀게 해봐!")
        }
    }
    func verdict(_ ok: Bool, _ score: Int, _ cm: String) {
        face = ok ? "yes" : "no"
        msg = "\(ok ? "통과" : "미통과") (귀여움 \(score)점) \(cm)"
        if ok {
            game.snd.win()
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) {
                let a = game.aegyoPassed()
                close(); game.toast("애교 통과! 보관함 +\(a.count)칸")
            }
        } else { game.snd.wrong() }
    }
}

struct JudgeFace: View {
    let state: String
    @State private var bob = false
    var body: some View {
        ZStack {
            Circle().fill(RadialGradient(colors: [Color(hex: "#fff6fa"), Color(hex: "#ffc2dc")], center: UnitPoint(x: 0.35, y: 0.3), startRadius: 0, endRadius: 70))
            ForEach([-1.0, 1.0], id: \.self) { s in
                Capsule().fill(Color(hex: "#4b2a3b")).frame(width: 10, height: state == "no" ? 4 : 14).offset(x: CGFloat(s) * 18, y: state == "no" ? -5 : -4)
                Ellipse().fill(Color(hex: "#ff5f9c").opacity(0.5)).frame(width: 16, height: 9).offset(x: CGFloat(s) * 30, y: 10)
            }
            if state == "yes" { HalfCircle().fill(Color(hex: "#4b2a3b")).frame(width: 18, height: 14).offset(y: 14) }
            else { Arc(up: state == "no").stroke(Color(hex: "#4b2a3b"), lineWidth: 3).frame(width: 18, height: 9).offset(y: state == "no" ? 22 : 14) }
        }
        .rotationEffect(.degrees(state == "listen" ? (bob ? 4 : 0) : state == "yes" ? (bob ? 10 : -10) : 0))
        .offset(y: state == "listen" && bob ? -6 : 0)
        .animation(state == "listen" ? .easeInOut(duration: 0.5).repeatForever(autoreverses: true) : state == "yes" ? .easeInOut(duration: 0.25).repeatCount(4, autoreverses: true) : .default, value: bob)
        .onChange(of: state) { _ in bob = false; DispatchQueue.main.async { bob = true } }
        .onAppear { bob = true }
    }
    struct HalfCircle: Shape { func path(in r: CGRect) -> Path { var p = Path(); p.addArc(center: CGPoint(x: r.midX, y: r.minY), radius: r.width / 2, startAngle: .degrees(0), endAngle: .degrees(180), clockwise: false); p.closeSubpath(); return p } }
    struct Arc: Shape { var up: Bool; func path(in r: CGRect) -> Path { var p = Path(); if up { p.addArc(center: CGPoint(x: r.midX, y: r.maxY), radius: r.width / 2, startAngle: .degrees(180), endAngle: .degrees(0), clockwise: false) } else { p.addArc(center: CGPoint(x: r.midX, y: r.minY), radius: r.width / 2, startAngle: .degrees(0), endAngle: .degrees(180), clockwise: false) }; return p } }
}

/// 3 seconds of microphone: how loud, how high and how bouncy the voice is (autocorrelation pitch, like the web game)
final class MicJudge: ObservableObject {
    private var engine: AVAudioEngine?
    func stop() { engine?.inputNode.removeTap(onBus: 0); engine?.stop(); engine = nil; try? AVAudioSession.sharedInstance().setCategory(.ambient, options: [.mixWithOthers]) }
    func listen(_ done: @escaping ((Double, Double, Double)?) -> Void) {
        AVAudioSession.sharedInstance().requestRecordPermission { ok in
            DispatchQueue.main.async {
                guard ok else { done(nil); return }
                let ses = AVAudioSession.sharedInstance()
                try? ses.setCategory(.playAndRecord, options: [.defaultToSpeaker, .mixWithOthers])
                try? ses.setActive(true)
                let e = AVAudioEngine(); self.engine = e
                let inp = e.inputNode, fmt = inp.outputFormat(forBus: 0), sr = fmt.sampleRate
                var ps: [Double] = [], loud = 0, n = 0
                let lock = NSLock()
                inp.installTap(onBus: 0, bufferSize: 2048, format: fmt) { buf, _ in
                    guard let ch = buf.floatChannelData?[0] else { return }
                    let len = Int(buf.frameLength); if len < 1500 { return }
                    var rms: Float = 0
                    for i in 0..<len { rms += ch[i] * ch[i] }
                    rms = sqrt(rms / Float(len))
                    var p: Double? = nil
                    if rms > 0.02 {
                        var best: Float = 0, bl = 0
                        let W = min(1024, len - 400)
                        for l in 40..<400 { var s: Float = 0; for i in 0..<W { s += ch[i] * ch[i + l] }; if s > best { best = s; bl = l } }
                        if bl > 0 { p = sr / Double(bl) }
                    }
                    lock.lock(); n += 1; if rms > 0.02 { loud += 1 }; if let p = p { ps.append(p) }; lock.unlock()
                }
                do { try e.start() } catch { self.stop(); done(nil); return }
                DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
                    self.stop()
                    lock.lock(); let P = ps, L = loud, N = max(1, n); lock.unlock()
                    let avg = P.isEmpty ? 0 : P.reduce(0, +) / Double(P.count)
                    let sd = P.isEmpty ? 0 : sqrt(P.reduce(0) { $0 + ($1 - avg) * ($1 - avg) } / Double(P.count))
                    Sound.shared.start()
                    done((Double(L) / Double(N), avg, sd))
                }
            }
        }
    }
}

// MARK: save code (move progress between phones: same code as the web / Android game)
struct SaveCodeView: View {
    @EnvironmentObject var game: Game
    @State private var out = ""
    @State private var inp = ""
    @State private var armed: [String: Any]? = nil
    var body: some View {
        let L = game.look
        Overlay(close: { game.codeOpen = false }) {
            Card {
                VStack(alignment: .leading, spacing: 8) {
                    Text("저장 코드").font(Fonts.jua(28)).foregroundColor(Color(L.ink)).frame(maxWidth: .infinity)
                    Text("이 코드를 복사해 두면 다른 폰이나 앱을 다시 깔았을 때 클래스, 보석, 뽑은 것, 설정을 그대로 가져올 수 있어. (하던 판은 처음부터)")
                        .font(Fonts.dodum(13)).foregroundColor(Color(L.soft))
                    Text(out).font(.system(size: 12, design: .monospaced)).foregroundColor(Color(L.ink)).lineLimit(4).textSelection(.enabled)
                        .padding(8).frame(maxWidth: .infinity, alignment: .leading)
                        .background(RoundedRectangle(cornerRadius: 12).stroke(Color(L.line), lineWidth: 2))
                    Button("복사하기") { UIPasteboard.general.string = out; game.ui(); game.toast("복사했어! 메모장이나 카톡 나에게 보내기에 붙여 둬") }
                        .buttonStyle(PillButton(kind: .pri)).frame(maxWidth: .infinity)
                    Text("받은 코드 불러오기").font(Fonts.dodum(13)).foregroundColor(Color(L.soft)).padding(.top, 6)
                    TextField("여기에 저장 코드를 붙여 넣어", text: $inp, axis: .vertical).lineLimit(3...4).font(.system(size: 12, design: .monospaced))
                        .padding(8).background(RoundedRectangle(cornerRadius: 12).stroke(Color(L.line), lineWidth: 2))
                        .onChange(of: inp) { _ in armed = nil }
                    Button(armedLabel) { load() }.buttonStyle(PillButton(kind: .mint)).frame(maxWidth: .infinity)
                }
            }
        }
        .onAppear { out = game.makeCode() }
    }
    var armedLabel: String { if let o = armed { return "클래스 \((o["lv"] as? Int) ?? 1) · 💎\((o["gems"] as? Int) ?? 0) 로 덮어쓸까? 한 번 더 눌러" }; return "불러오기" }
    func load() {
        guard let o = Game.readCode(inp) else { game.ui(); game.toast("코드가 이상해. 끝까지 다 붙여 넣었는지 봐줘"); return }
        if armed == nil { armed = o; game.ui(); return }
        game.applyCode(o); game.codeOpen = false; game.snd.magic(); game.toast("불러왔어! 클래스 \(game.lv)부터 이어서 하자")
    }
}

// MARK: legendary picture finished: rainbow rays, gems counting up
struct LegendView: View {
    @EnvironmentObject var game: Game
    @State private var shown = false
    @State private var n = 0
    @State private var spin = false
    @State private var total = ""
    var body: some View {
        let lg = game.legend
        ZStack {
            RadialGradient(colors: [Color(red: 40 / 255, green: 20 / 255, blue: 70 / 255).opacity(0.55), Color(red: 20 / 255, green: 10 / 255, blue: 40 / 255).opacity(0.8)], center: .center, startRadius: 0, endRadius: 500).ignoresSafeArea()
            Rays(tier: "leg").frame(width: 900, height: 900).rotationEffect(.degrees(spin ? 360 : 0)).opacity(0.5)
                .animation(.linear(duration: 9).repeatForever(autoreverses: false), value: spin)
            VStack(spacing: 8) {
                Text("✦ 전설 도안 클리어! ✦").font(Fonts.jua(24))
                    .foregroundStyle(LinearGradient(colors: ["#ff7ab6", "#ffb21f", "#4bbd68", "#3b9ddd", "#8757d6"].map { Color(hex: $0) }, startPoint: .leading, endPoint: .trailing))
                Text(lg?.name ?? "").font(Fonts.jua(20)).foregroundColor(Color(hex: "#4b2a3b"))
                Text("💎 +\(n)").font(Fonts.jua(30)).foregroundColor(Color(hex: "#8757d6"))
                Text(total).font(Fonts.dodum(14)).foregroundColor(Color(hex: "#9a6781"))
                Button("좋아!") { game.ui(); game.legend = nil }.buttonStyle(PillButton(kind: .pri)).padding(.top, 4)
            }
            .padding(.vertical, 26).padding(.horizontal, 30)
            .background(RoundedRectangle(cornerRadius: 26).fill(Color(hex: "#fffaf4")))
            .scaleEffect(shown ? 1 : 0).rotationEffect(.degrees(shown ? 0 : -25))
        }
        .onAppear {
            spin = true
            withAnimation(.timingCurve(0.3, 1.7, 0.5, 1, duration: 0.6)) { shown = true }
            let got = lg?.got ?? 0, t0 = Date().addingTimeInterval(0.6)
            Timer.scheduledTimer(withTimeInterval: 1 / 30, repeats: true) { tm in
                let p = min(1, max(0, Date().timeIntervalSince(t0) / 0.9))
                n = Int((Double(got) * p).rounded())
                if p >= 1 { tm.invalidate(); total = got > 0 ? "💎\(game.gems) (+\(got))" : "다시 깬 거라 보석은 없어"; game.ui() }
            }
        }
    }
}
