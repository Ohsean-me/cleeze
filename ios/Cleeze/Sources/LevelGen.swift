import Foundation

// Port of the web game's makeLevel(): every bead starts out of place, beads come as clumps (diagonals count) of at least 3,
// some colours form a cycle (A on B's spots, B on C's ...), then polish / gather / noLone passes, and the board is dealt
// again (up to 12 times, 3 s) if a lonely bead is still left.

@inline(__always) func rnd(_ n: Int) -> Int { n <= 0 ? 0 : Int.random(in: 0..<n) }
@inline(__always) func pick<T>(_ a: [T]) -> T { a[rnd(a.count)] }
@inline(__always) func nowMs() -> Double { CFAbsoluteTimeGetCurrent() * 1000 }

struct Board: Codable {
    var w: Int
    var h: Int
    var tgt: [Int]
    var cur: [Int]
    var tray: [Int]
    var name: String
    var total: Int = 0
    var awarded: [Int] = []
    var finished: Bool = false
    var photo: Bool = false
    var secret: Bool = false
    var pay: Int = 0            // gems paid when finished (shown on the win panel)
}

let BASE = 48, MAXSLOTS = 72

enum LevelGen {
    static func make(_ P: Pic, _ lvl: Int, _ tryN: Int = 0, _ t0In: Double? = nil) -> Board {
        let t0 = t0In ?? nowMs()
        let W = P.w, H = P.h
        var act: [Int] = []
        var back = [Int](repeating: -1, count: W * H)
        for (i, c) in P.cells.enumerated() where c >= 0 { back[i] = act.count; act.append(i) }
        let n = act.count
        let tgt = act.map { P.cells[$0] }
        let f = max(1, min(10, lvl))
        let big = max(1.0, (Double(n) / 220).squareRoot())
        let cMin = Int(((3 + Double(f) * 0.6) * min(big, 1.6)).rounded())
        let cMax = Int(((4 + Double(f) * 3) * big).rounded())
        let N4 = [(1, 0), (-1, 0), (0, 1), (0, -1)], N8 = N4 + [(1, 1), (1, -1), (-1, 1), (-1, -1)]
        func nbs(_ D: [(Int, Int)]) -> [[Int]] {
            (0..<n).map { i in
                let x = act[i] % W, y = act[i] / W
                var o: [Int] = []
                for (a, d) in D { let X = x + a, Y = y + d; if X >= 0 && Y >= 0 && X < W && Y < H && back[Y * W + X] >= 0 { o.append(back[Y * W + X]) } }
                return o
            }
        }
        let NB4 = nbs(N4), NB8 = nbs(N8)
        var total: [Int: Int] = [:]
        for c in tgt { total[c, default: 0] += 1 }
        let tot = { (c: Int) -> Int in total[c] ?? 0 }

        func cost(_ cur: [Int]) -> Int {
            var g = [Int](repeating: -1, count: n), bad = 0
            for i in 0..<n {
                if cur[i] == tgt[i] { bad += 10 }
                if g[i] >= 0 { continue }
                var q = [i]; g[i] = i; var c = 0
                while let p = q.popLast() { c += 1; for j in NB8[p] where g[j] < 0 && cur[j] == cur[i] { g[j] = i; q.append(j) } }
                if c < 3 && tot(cur[i]) >= 3 { bad += c }
            }
            return bad
        }
        func groups(_ cur: [Int]) -> (g: [Int], sz: [Int]) {
            var g = [Int](repeating: -1, count: n), sz: [Int] = []
            for i in 0..<n {
                if g[i] >= 0 { continue }
                let id = sz.count; var q = [i]; g[i] = id; var c = 0
                while let p = q.popLast() { c += 1; for j in NB8[p] where g[j] < 0 && cur[j] == cur[i] { g[j] = id; q.append(j) } }
                sz.append(c)
            }
            return (g, sz)
        }

        // colour-cycle gimmick
        var CADJ: [Int: Set<Int>] = [:]
        for i in 0..<n { for j in NB8[i] where tgt[i] != tgt[j] { CADJ[tgt[i], default: []].insert(tgt[j]) } }
        let LOCK = 1 << 30

        func cycles(_ cur: inout [Int], _ bid: inout [Int], _ lock: inout [UInt8], _ left: inout [Int: Int]) {
            var used = Set<Int>()
            let ok = { (c: Int) -> Bool in tot(c) >= 3 && !used.contains(c) }
            let want = f >= 8 ? (P.cyc ? 1 : 0) : P.cyc ? (n >= 200 ? 3 : 2) : (f <= 4 && n >= 150 ? 2 : 1)
            let share = P.cyc ? 0.6 : 0.3
            func clump(_ c: Int, _ k: Int, _ nx: Double?, _ ny: Double?) -> [Int] {
                var out: [Int] = [], seen = [UInt8](repeating: 0, count: n), cand: [Int] = []
                for i in 0..<n where tgt[i] == c && lock[i] == 0 { cand.append(i) }
                if let nx = nx, let ny = ny {
                    func d(_ a: Int) -> Double { hypot(Double(act[a] % W) - nx, Double(act[a] / W) - ny) }
                    cand.sort { d($0) < d($1) }
                } else { cand.shuffle() }
                for s in cand {
                    if out.count >= k { break }
                    if seen[s] != 0 { continue }
                    var q = [s], piece: [Int] = []; seen[s] = 1
                    while !q.isEmpty && out.count + piece.count < k {
                        let p = q.removeFirst(); piece.append(p)
                        for j in NB4[p].shuffled() where seen[j] == 0 && lock[j] == 0 && tgt[j] == c { seen[j] = 1; q.append(j) }
                    }
                    if piece.count >= 3 { out += piece }
                }
                return out
            }
            func mid(_ L: [Int]) -> (Double, Double) {
                var x = 0.0, y = 0.0
                for i in L { x += Double(act[i] % W); y += Double(act[i] / W) }
                return (x / Double(L.count), y / Double(L.count))
            }
            if want <= 0 { return }
            for _ in 0..<want {
                let starts = total.keys.filter(ok).shuffled()
                var cyc: [Int]? = nil
                for a in starts {
                    let nb = (CADJ[a] ?? []).filter { ok($0) && $0 != a }
                    if nb.isEmpty { continue }
                    let b = pick(Array(nb))
                    let third = Array((CADJ[b] ?? []).union(CADJ[a] ?? [])).filter { ok($0) && $0 != a && $0 != b }
                    cyc = !third.isEmpty && Double.random(in: 0..<1) < (P.cyc ? 0.85 : 0.6) ? [a, b, pick(third)] : [a, b]
                    break
                }
                guard let cy = cyc else { break }
                cy.forEach { used.insert($0) }
                let L = cy.count
                let k = min(cy.map { left[$0] ?? 0 }.min() ?? 0, max(5, Int((Double(n) * share / Double(L) / Double(want)).rounded())))
                if k < 3 { continue }
                var spots: [[Int]] = []
                var cx: Double? = nil, cyy: Double? = nil
                for j in 0..<L {
                    let sp = clump(cy[(j + 1) % L], k, cx, cyy)
                    spots.append(sp)
                    if !sp.isEmpty && cx == nil { let m = mid(sp); cx = m.0; cyy = m.1 }
                }
                let m = spots.map { $0.count }.min() ?? 0
                if m < 3 { continue }
                for j in 0..<L {
                    for i in spots[j].prefix(m) { cur[i] = cy[j]; bid[i] = LOCK; lock[i] = 1 }
                    left[cy[j], default: 0] -= m
                }
            }
        }

        func build() -> ([Int], [UInt8]) {
            var cur = [Int](repeating: -1, count: n), bid = [Int](repeating: -1, count: n), lock = [UInt8](repeating: 0, count: n)
            var left = total
            var blobs: [[Int]] = []
            cycles(&cur, &bid, &lock, &left)
            for s0 in Array(0..<n).shuffled() {
                if bid[s0] >= 0 { continue }
                let size = cMin + rnd(cMax - cMin + 1)
                var q = [s0], B: [Int] = []
                let id = blobs.count
                while !q.isEmpty && B.count < size {
                    let c = q.remove(at: rnd(min(q.count, 2)))
                    if bid[c] >= 0 { continue }
                    bid[c] = id; B.append(c)
                    for j in NB4[c] where bid[j] < 0 { q.append(j) }
                }
                blobs.append(B)
            }
            // fold blobs smaller than 3 into a neighbouring blob
            for b in 0..<blobs.count {
                let B = blobs[b]
                if B.count >= 3 || B.isEmpty { continue }
                var t = -1
                outer: for c in B { for j in NB4[c] { let o = bid[j]; if o != b && o >= 0 && o < blobs.count && !blobs[o].isEmpty { t = o; break outer } } }
                if t >= 0 { for c in B { bid[c] = t; blobs[t].append(c) }; blobs[b] = [] }
            }
            blobs = blobs.filter { !$0.isEmpty }.shuffled().sorted { $0.count > $1.count }
            func choose(_ B: [Int], _ L: Int) -> Int {
                var here: [Int: Int] = [:], adj = Set<Int>()
                for i in B { here[tgt[i], default: 0] += 1; for j in NB8[i] where cur[j] >= 0 { adj.insert(cur[j]) } }
                var best = -1, bs = -1e9
                for (k, lc) in left where lc > 0 {
                    let fits = lc >= L || (lc >= 3 && L - lc >= 3)
                    let sc = -Double(here[k] ?? 0) * 6 + (fits ? 8 : 0) + (lc == L ? 6 : 0) + (adj.contains(k) ? Double(min(L, 6)) * 0.8 : 0) + Double(min(lc, L)) * 0.3 + Double.random(in: 0..<3)
                    if sc > bs { bs = sc; best = k }
                }
                return best
            }
            for B in blobs {
                var pos = 0
                while pos < B.count {
                    let L = B.count - pos, c = choose(B, L)
                    if c < 0 { break }
                    var m = min(left[c] ?? 0, L)
                    if m < L && L - m < 3 && L - 3 >= 1 { m = min(m, L - 3) }
                    if m < 1 { m = min(left[c] ?? 0, L) }
                    if m < 1 { break }
                    for _ in 0..<m { cur[B[pos]] = c; pos += 1 }
                    left[c, default: 0] -= m
                }
            }
            // anything left unfilled (should not happen): fill with whatever is left
            for i in 0..<n where cur[i] < 0 { if let e = left.first(where: { $0.value > 0 }) { cur[i] = e.key; left[e.key, default: 0] -= 1 } else { cur[i] = tgt[i] } }
            // beads sitting on their own colour: swap so nothing starts in place
            for _ in 0..<3 {
                for i in 0..<n where cur[i] == tgt[i] {
                    let okj = { (j: Int) -> Bool in cur[j] != cur[i] && cur[i] != tgt[j] && cur[j] != tgt[i] }
                    var js = NB8[i].filter { lock[$0] == 0 && okj($0) }
                    if js.isEmpty { js = (0..<n).filter { lock[$0] == 0 && okj($0) } }
                    if js.isEmpty { js = (0..<n).filter(okj) }
                    if !js.isEmpty { let j = pick(js); cur.swapAt(i, j) }
                }
            }
            return (cur, lock)
        }

        func polish(_ cur: inout [Int], _ lock: inout [UInt8]) {
            var c0 = cost(cur)
            var it = 0
            while it < 250 && c0 > 0 {
                it += 1
                let (g, sz) = groups(cur)
                var bad: [Int] = []
                for i in 0..<n where cur[i] == tgt[i] || (sz[g[i]] < 3 && tot(cur[i]) >= 3) { bad.append(i) }
                if bad.isEmpty { break }
                let i = pick(bad), a = cur[i], x = act[i] % W, y = act[i] / W
                var cand: [Int] = []
                for dy in -2...2 { for dx in -2...2 { let X = x + dx, Y = y + dy; if X >= 0 && Y >= 0 && X < W && Y < H && back[Y * W + X] >= 0 { cand.append(back[Y * W + X]) } } }
                for _ in 0..<30 { let j = rnd(n); if NB8[j].contains(where: { cur[$0] == a }) { cand.append(j) } }
                var bj = -1, bc = c0
                for j in cand {
                    if cur[j] == a || lock[j] != 0 { continue }
                    cur.swapAt(i, j); let c = cost(cur); if c < bc { bc = c; bj = j }; cur.swapAt(i, j)
                }
                if bj >= 0 { cur.swapAt(i, bj); lock.swapAt(i, bj); c0 = bc }
            }
        }

        var best: [Int] = [], bestLock: [UInt8] = [], bc = Int.max
        let tA = nowMs()
        var a = 0
        while a < 8 && bc > 0 && (a < 2 || nowMs() - tA < 700) {
            var (cur, lock) = build()
            polish(&cur, &lock)
            let c = cost(cur)
            if c < bc { bc = c; best = cur; bestLock = lock }
            a += 1
        }

        // gather: tiny clumps (4 or fewer) of a common colour move next to a bigger clump of that colour
        do {
            var cur = best
            let lock = bestLock
            func score() -> Double {
                let (g, sz) = groups(cur)
                var s = Double(sz.count) * 0.3
                for i in 0..<n { let z = sz[g[i]]; if z < 3 && tot(cur[i]) >= 3 { s += 20 } else if z <= 4 && tot(cur[i]) >= 6 { s += 1 } }
                return s
            }
            var s0 = score()
            let T0 = nowMs(), keep = max(1, Int((Double(n) * 0.004).rounded()))
            var it = 0
            while it < 400 && nowMs() - T0 < 400 {
                it += 1
                let (g, sz) = groups(cur)
                var idSet = Set<Int>(), ids: [Int] = []
                for i in 0..<n where sz[g[i]] <= 4 && tot(cur[i]) >= 6 && lock[i] == 0 { if idSet.insert(g[i]).inserted { ids.append(g[i]) } }
                if ids.count <= keep { break }
                let id = pick(ids)
                let G = (0..<n).filter { g[$0] == id }
                let ac = cur[G[0]], inG = Set(G)
                var done: [(Int, Int)] = []
                for i in G {
                    var cand: [Int] = []
                    for j in 0..<n {
                        if inG.contains(j) || cur[j] == ac || lock[j] != 0 || tgt[j] == ac || cur[j] == tgt[i] { continue }
                        if NB8[j].contains(where: { cur[$0] == ac && !inG.contains($0) }) { cand.append(j) }
                    }
                    if cand.isEmpty { break }
                    let j = pick(cand); cur.swapAt(i, j); done.append((i, j))
                }
                let v = score()
                if v < s0 { s0 = v } else { for (i, j) in done.reversed() { cur.swapAt(i, j) } }
            }
            best = cur
        }

        // noLone: no lonely beads at all unless that colour has fewer than 3 beads on the board
        do {
            var cur = best
            var c0 = cost(cur), side = 40
            let T1 = nowMs()
            var it = 0
            while it < 150 && c0 > 0 && nowMs() - T1 < 1500 {
                it += 1
                let (g, sz) = groups(cur)
                var bad: [Int] = []
                for i in 0..<n where cur[i] == tgt[i] || (sz[g[i]] < 3 && tot(cur[i]) >= 3) { bad.append(i) }
                if bad.isEmpty { break }
                var moved = false
                var sx = -1, sy = -1
                for i in bad.shuffled() {
                    let a = cur[i]
                    var bx = -1, by = -1, bcost = c0
                    func tryS(_ x: Int, _ y: Int) {
                        if cur[x] == cur[y] { return }
                        cur.swapAt(x, y)
                        let c = cost(cur)
                        if c < bcost { bcost = c; bx = x; by = y } else if c == c0 && sx < 0 && Double.random(in: 0..<1) < 0.2 { sx = x; sy = y }
                        cur.swapAt(x, y)
                    }
                    var near = Set<Int>()
                    for k in 0..<n where cur[k] == a && g[k] != g[i] && sz[g[k]] >= 2 { for j in NB8[k] where cur[j] != a { near.insert(j) } }
                    if cur[i] == tgt[i] { for _ in 0..<60 { near.insert(rnd(n)) } }
                    for j in near { tryS(i, j) }
                    if cur[i] != tgt[i] {
                        var ring = Set<Int>()
                        for k in 0..<n where g[k] == g[i] { for j in NB8[k] where cur[j] != a { ring.insert(j) } }
                        let from = Array((0..<n).filter { cur[$0] == a && g[$0] != g[i] && sz[g[$0]] >= 4 }.shuffled().prefix(40))
                        for j in ring { for k in from { tryS(j, k) } }
                    }
                    if bx >= 0 { cur.swapAt(bx, by); c0 = bcost; moved = true; break }
                    // rotate three beads
                    var best3: (Int, Int, Int, Int)? = nil
                    func nearOf(_ c: Int) -> [Int] {
                        var o = Set<Int>()
                        for k in 0..<n where cur[k] == c && sz[g[k]] >= 2 { for j in NB8[k] where cur[j] != c { o.insert(j) } }
                        return Array(Array(o).shuffled().prefix(40))
                    }
                    for j in Array(near).prefix(40) {
                        let b0 = cur[j]
                        if b0 == a { continue }
                        for k in nearOf(b0) {
                            if k == i || k == j { continue }
                            let c = cur[k]
                            cur[j] = a; cur[k] = b0; cur[i] = c
                            let v = cost(cur)
                            if v < bcost { bcost = v; best3 = (j, k, c, b0) }
                            cur[i] = a; cur[j] = b0; cur[k] = c
                        }
                    }
                    if let b3 = best3 { let (j, k, c, b0) = b3; cur[j] = a; cur[k] = b0; cur[i] = c; c0 = bcost; moved = true; break }
                }
                if !moved {
                    if sx >= 0 && side > 0 { side -= 1; cur.swapAt(sx, sy); continue }
                    break
                }
            }
            best = cur
        }

        if tryN < 12 && nowMs() - t0 < 3000 {
            var g = [Int](repeating: -1, count: n), bad = false
            for i in 0..<n {
                if best[i] == tgt[i] { bad = true; break }
                if g[i] >= 0 { continue }
                var q = [i]; g[i] = 1; var c = 0
                while let p = q.popLast() { c += 1; for j in NB8[p] where g[j] < 0 && best[j] == best[i] { g[j] = 1; q.append(j) } }
                if c < 3 && tot(best[i]) >= 3 { bad = true; break }
            }
            if bad { return make(P, lvl, tryN + 1, t0) }
        }
        var full = [Int](repeating: -1, count: W * H)
        for (k, p) in act.enumerated() { full[p] = best[k] }
        return Board(w: W, h: H, tgt: P.cells, cur: full, tray: [Int](repeating: -1, count: BASE), name: P.name)
    }

    /// clump size jumps around level to level (10 = big easy clumps ... 2 = small bits). Levels 1-10 step from 10 down to 6.
    static func fracFor(_ l: Int) -> Int {
        if l <= 10 { return 10 - (l - 1) / 2 }
        let P = GameData.shared.patterns
        let p: Pic? = P.isEmpty ? nil : P[(l - 1) % P.count]
        let r = Double.random(in: 0..<1)
        if let p = p, p.hd { return 2 + (r < 0.5 ? 1 : 0) }
        return r < 0.35 ? 8 + rnd(3) : r < 0.85 ? 4 + rnd(4) : 2 + (Double.random(in: 0..<1) < 0.5 ? 1 : 0)
    }
}
