import re, json
P = """Aik inventor ne aik bronze dragon ke munh mein ball rakhi
aur emperor se kaha
Agar yeh kabhi neechay gir jaye, toh foran bhaag jana
Yeh sun kar poora darbaar hansi se goonj utha
Yeh aik giant bronze jar tha jis ke gird aath dragons liptay hue thay
aur har dragon ne aik bronze frog ke khulay munh ke upar ball pakri hui thi
Lekin emperor ke paas duniya ki sab se bari army thi
wo bhala aik jar se dar kar kyun bhaagta
Kuch hafton baad aik ball giri
magar kuch bhi nahi hua
Emperor ke cup mein halki si lehar tak nahi aayi
Ab sab pehle se bhi zyada hansnay lagay
Emperor ne usay duniya ka sab se mehanga khilona kaha
aur inventor ko uske jar samait shehar se bahar nikaal diya
Wo akela us jar ko ghasit kar shehar ke bahar aik pahari par le gaya
aur wahin rehnay laga
Phir aik raat pehli ball giri
phir doosri
aur achanak saari aath balls aik saath gir gayin
Wo bhaagta hua city gates par pohancha
aur sab ko bahar nikalnay ke liye chillanay laga
lekin guards ne uska mazaaq uraya
ke kya tumharay frogs ko phir bhook lag gayi hai
aur hanstay hue usay wapas pahari par bhej diya
Agli subah poora mahal sirf malbay ka dher ban chuka tha
Asal mein us jar ke andar aik bhari pendulum latka hua tha
jis se har dragon ki taraf aik rod jati thi
Halka sa jhatka lagtay hi pendulum rod se takrata
dragon ka jabra khulta aur ball gir jati
Pehli dafa jab aik ball giri thi
wo door se aane walay jhatkay ka signal tha
jisay sab ne mazaaq samajh kar ignore kar diya
Kabhi kabhi khamosh warnings ko nazarandaz karna sab se bhari parhta hai
Aisi hi sharp real world stories
aur agar aap medical field mein hain
toh ef see pee es pee jee induction aur house jobs ki authentic guidance ke liye
imran a arain ko abhi follow karein""".split("\n")
syl = lambda s: sum(max(1, len(re.findall(r"[aeiou]+", w.lower()))) for w in s.split())
S = [syl(p) for p in P]
gaps = [tuple(map(float, l.split())) for l in open("sil.txt")]
segs = []; t = 0.0
for a, b in gaps:
    segs.append((t, a)); t = b
segs = [s for s in segs if s[1] - s[0] > 0.05]
n, m = len(P), len(segs)
rate = sum(e - s for s, e in segs) / sum(S)
INF = 1e18
# dp[i][j]: first i phrases use first j segments; phrase may span several segments; a segment may also hold 2 phrases (rare): allow by merging phrases too
best = {}
import functools, sys
sys.setrecursionlimit(10000)
@functools.lru_cache(None)
def f(i, j):
    if i == n and j == m: return (0.0, ())
    if i == n or j == m: return (INF, ())
    res = (INF, ())
    for di in (1, 2):
        if i + di > n: break
        sy = sum(S[i:i+di])
        for dj in range(1, 7):
            if j + dj > m: break
            d = segs[j+dj-1][1] - segs[j][0]
            pause = sum(segs[k+1][0] - segs[k][1] for k in range(j, j+dj-1))
            sp = d - pause
            c = (sp - rate*sy)**2 / (rate*sy) + (0.6 if di == 2 else 0)
            r = f(i+di, j+dj)
            if r[0] + c < res[0]: res = (r[0] + c, ((i, di, j, dj),) + r[1])
    return res
cost, path = f(0, 0)
out = []
for i, di, j, dj in path:
    a, b = segs[j][0], segs[j+dj-1][1]
    if di == 1: out.append((i, a, b))
    else:
        s1, s2 = S[i], S[i+1]; mid = a + (b - a) * s1 / (s1 + s2)
        out += [(i, a, mid), (i+1, mid, b)]
for i, a, b in out: print(f"{i:2d} {a:6.2f}-{b:6.2f}  {P[i][:60]}")
json.dump([{"i": i, "a": round(a, 3), "b": round(b, 3), "t": P[i]} for i, a, b in out], open("phrases.json", "w"), indent=1)
print("rate", rate, "cost", cost)
