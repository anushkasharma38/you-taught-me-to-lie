YOU TAUGHT ME TO LIE
The House That Listens  |  Unhinged edition  |  Performance update

PLAY

1. Right-click the ZIP on Windows and choose Extract All.
2. Open the extracted folder and double-click PLAY.html.
3. Choose Enter the house. Headphones help, but all puzzle sounds have
   a visible cue. No installation, account or internet connection is needed.

Your sister disappeared during a game of hide and seek. Find out who
answered her knocks. The objective in the top left and the hints tell
the truth. The narrator, map, objects and signs may disagree with them.

Walk up the carpet and face the painting. Tap E two to twelve times,
pause for its reply, then turn around. Remember your first knock count.

GRAPHICS

Open How to play on the title screen or press Esc while playing.
Click the Graphics button to cycle through three settings.

Auto     Adapts to the current device and workload.
Smooth   Uses a lower resolution for steadier motion.
Detail   Keeps the 3D view at its highest supported resolution.

The browser remembers this choice. Hardware acceleration is used when
available. A software renderer runs on browsers without WebGL 2.
The game keeps the same story, controls and save format. Keep the old
files if you have an existing local save, as some browsers separate
saves by the exact file path.

CONTROLS

WASD                  Walk and strafe
Shift                 Run
Drag the scene        Look around
L                     Toggle free mouse look if the browser supports it
Arrow keys            Walk forward or backward and turn
I / K                 Look up or down
Q                     Turn around
E / click             Use a nearby object or knock
R                     Talk back to the narrator or tell him a lie
F                     Steal a word or rewrite a sentence
B                     Call Red, calm him down or ask for your key
M                     Toggle the live map
H                     Get a truthful hint
J                     Read your letters
V                     Toggle sound
P or Esc              Pause and resume

On touch devices, use the left pad, swipe elsewhere to look around,
and tap the action prompt. Landscape gives a wider view.

In How to play you can turn on Gentle mode to stop the watcher moving,
or Reduced motion to remove the walking bob and skip the rolling camera.
Some scenes involve darkness, a pursuing figure and sudden sounds.

The game saves locally. It remembers your completed runs and which
clues you relied on. Clearing browser storage or moving the standalone
file may reset progress. Online and offline saves are separate.
There are five endings, seven locations including one optional room,
and ten achievements. The red string and the four letters matter.
Three different retorts open up another route in the final gallery.
In the bedroom, turn around and run along the carpet. Step onto a gold
plate at either side of the far door. Stay put until the gate closes.

MEME MIX

Open Meme mix from the title screen or the pause menu. Tap a line to
preview its sound. Press the frequency button to cycle through Balanced,
Occasional and Chaos. Volume zero turns off the reactions. V toggles all
game audio. Puzzle melodies, knocks and the tape take priority.

The first 20 lines use captions and comic effects. Lines 21 through 40
use new spoken performances. No original Instagram recordings are included.
To personalize any line, select it and choose Use my clip. Pick a short
audio file you have permission to use. The first six seconds play, and
Restore cue switches back to the default. Files stay in your browser.
Local storage availability depends on your browser and file settings.

OTHER EDITIONS

WORLDS.html opens the illustrated seven-world adventure.
CLASSIC.html opens the three-door puzzle. Each has its own save.
Keep the three files together for the menu links to work.

EDIT

All editable source and web assets are in project/dist.
  index.html, mansion.css      First-person menu, controls and HUD
  house.js                     Movement, choices, story, sounds and saves
  architecture.js              Seven rooms, props, textures and collision data
  antics.js                    Reactions, narrator, word powers and trophies
  lens.js                      Perspective 3D renderer and depth buffer
  worlds.html                  Illustrated adventure
  journey.js, levels.js, stage.js, ui.js, world.css    Illustrated game code
  classic.html, game.js, style.css                    Three-door game
  rules.js                     Earlier games' puzzle generator
  license-*.txt                Font licenses

The originals directory contains high-resolution image and audio masters.
The web game uses its own WebP and MP3 copies. Preserve the cue times
when editing the recordings. No network downloads are required in-game.

After editing, use Python 3 to regenerate the three standalone pages.
Run this command from the folder containing this file.

    py make-offline.py

To preview the editable project in a browser, run

    py -m http.server 8000 --bind 127.0.0.1 --directory project/dist

Open http://127.0.0.1:8000 in your browser. Ctrl+C stops the server.
Replace py with python3 on macOS or Linux.

To run the included tests, open the project folder in a terminal with
Node.js installed and run

    node verify-mansion.js
    node verify.js
    node profile.js

For static hosting, upload the contents of project/dist only.

