"""Find where the action is in each how-to video, so the player can keep that part of the app in view on a phone.

The videos join the highlighted spot to its caption with an orange (or green) line. Where that line leaves the phone is
the height of the highlight. Writes src/content/guide-focus.json: slug -> [[second, height from 0 top to 1 bottom], ...].
Needs ffmpeg. Run from the project root after adding or replacing a video:  python3 research/tools/guide-focus.py
"""
import glob, json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

FPS, X, W = 5, 676, 4        # sample this often, in a thin strip just right of the phone
TOP, HEIGHT = 126, 890       # the app screen inside the 1920x1080 frame (also in globals.css, .gdev)


def track(path):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', path, '-vf', f'fps={FPS},crop={W}:1080:{X}:0',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    size, points = W * 1080 * 3, []
    for k in range(len(raw) // size):
        frame, rows = raw[k * size:(k + 1) * size], []
        for y in range(100, 1045):
            r, g, b = frame[y * W * 3 + 3:y * W * 3 + 6]
            if (r > 225 and 90 < g < 150 and b < 80) or (r < 120 and g > 150 and 90 < b < 165):
                rows.append(y)
        if rows:
            points.append((k / FPS, (sum(rows) / len(rows) - TOP) / HEIGHT))
    moves = []
    for t, y in points:
        if not moves or abs(y - moves[-1][1]) > .05:
            moves.append([t, round(min(1, max(0, y)), 2)])
    # drop blips under half a second, and start each move a touch before the highlight appears
    ends = [m[0] for m in moves[1:]] + [1e9]
    return [[max(0, round(t - .4, 1)), y] for (t, y), end in zip(moves, ends) if end - t >= .5]


files = sorted(glob.glob('public/video/*.mp4'))
with ThreadPoolExecutor() as pool:
    found = dict(zip([os.path.basename(f)[:-4] for f in files], pool.map(track, files)))
with open('src/content/guide-focus.json', 'w') as out:
    out.write('{\n' + ',\n'.join(f'  "{k}": {json.dumps(v)}' for k, v in found.items()) + '\n}\n')
print(f'{len(found)} videos')
