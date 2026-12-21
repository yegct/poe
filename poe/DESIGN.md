# Poe

A cosy, funny portrait of Poe, a pitbull, at home on an evening in his living room. He does ordinary dog things on his own, and every minute or two he puts on glasses and recites philosophy.

Poe is a real dog, and this is a tribute to him. He should be roughly recognisable, in similar colours and markings. He doesn't need to be an exact likeness.

## Poe

- **Build:** a young, muscular, medium-large pitbull. He has a broad head, a deep chest and a thin tail that tapers to a point.
- **Coat:** short and smooth, a warm fawn or red-tan. The back and sides are the deepest orange-tan, and the head is slightly lighter and greyer.
- **White markings:** a white blaze down the middle of the chest that widens into a bib. Most of his paws are white, and a few have a brown toe. There is a faint pale stripe between his eyes.
- **Face:** a grey-brown muzzle, a large dark slate-grey nose and a grey-tinged lower lip. His eyes are rimmed in dark grey and are amber-brown, sometimes looking bluish-grey in the light. A few lower teeth show when he is relaxed.
- **Ears:** folded "rose" ears. One often flops while the other stands up.
- **Glasses:** thick, dark, rounded-rectangle frames with small silver studs at the hinges.

The close-up of his face is the showpiece. It is detailed and good-looking in 3D: a well-modelled muzzle, nose, wrinkles, eyes with life in them, ears, whiskers and a mouth that can form speech-like shapes. The glasses sit properly on his face.

## The room

A cosy, slightly lived-in living room on an evening. The light comes from lamps, and the TV glows. The TV screen itself is never visible, so nothing is shown on it. Its soft, shifting glow tints the room. There is a grey-green fabric couch with cushions and a dark throw blanket, a round ottoman in the middle of the floor, a rug, and a few small everyday objects around. The look is soft and stylised, not photorealistic.

Poe is the only character. No people appear.

## What happens

Poe chooses what to do himself, at random, with variety, and never does the same thing twice in a row.

**Dog behaviours**
- **Napping on the couch:** curled or sprawled, snoring contentedly. His ribs rise and fall, and his paws or ears twitch now and then.
- **Running laps around the ottoman:** around and around, ears flapping, body leaning into the turns, paws skidding a little on the corners.
- **Sitting and scratching:** he sits and scratches himself with a back leg, with a happy shake of the head.
- **Quiet extras:** a big stretch, a yawn, a head tilt, and sniffing the rug or floor. These also act as transitions between the bigger activities, such as standing up and lying down. Transitions look natural: he gets up, shakes off sleep and moves to the next thing.

**Philosopher mode:** once every minute or two, after a few dog behaviours, the camera glides in to a close-up of Poe's face. Glasses appear on his face as the face fills the screen, with a little settle or wobble. A quote scrolls along the bottom of the screen and his mouth moves in time with the words, opening and closing with the syllables. Quiet dog noises sound while he "speaks". When the quote ends, the glasses disappear as the camera pulls back and he returns to being a dog. Each quote takes about 10–20 seconds, depending on its length.

### The quote ticker

- A single line of text in a soft, translucent band along the bottom of the screen, scrolling right to left at a steady reading pace like a news ticker.
- The word being "spoken" is lightly highlighted, so you can see it match his mouth.
- The author's name comes in after the quote.
- The words are never spoken aloud.
- The text stays readable on both a computer and a small phone screen.

### The quotes

The quotes come from a file the owner supplies, `src/quotes.txt`, which is the page's only source of quotes. It has 111 short, public-domain quotes from classic philosophers (Marcus Aurelius, Epictetus, Seneca, Socrates, Plato, Aristotle, Confucius, Lao Tzu, Nietzsche, Emerson, Thoreau and others), in older translations. Each line is `quote | author`, and the `|` separates the quote from its author. The quotes are shown in a shuffled order, and none repeats until all have been shown. Nothing is added to or changed in the quote text.

## Sound

Everything is generated in code. A "Tap to meet Poe" start screen comes first, so the browser lets sound play.

- Snoring while he naps.
- Paws on the floor while he runs, scratching sounds while he scratches, and small huffs, yawns and snorts for the quiet extras.
- A faint, cosy room tone.
- During quotes: soft, low barks, woofs and huffs, roughly one every few words. They are quiet enough to feel like mumbling, and his mouth opens on each one.
- Sound can be muted.

## Camera

The camera is directed. You can't move it. In the wide shot it sits at a slightly raised angle that shows the couch, the ottoman and the rug, and drifts slowly. It glides in for the philosopher close-up and glides out again. It can shift smoothly to follow Poe if he runs somewhere that needs a different view.

## Controls

The page is watch-only by default.

- **Tap or click Poe:** he reacts to what he was doing, then picks another activity at random.
  - A sleeping Poe wakes with a startled snort and a stretch.
  - A running Poe skids to a stop and looks at you.
  - A scratching Poe pauses and tilts his head.
  - Every tap gets a soft woof.
- **Optional button panel:** a small panel of buttons triggers specific behaviours: nap, run, scratch, stretch, philosophise and so on. It can be hidden, and by default it is unobtrusive.
- **Mute:** a sound on/off button.

**Computer:** mouse clicks and, optionally, keys for the same things as the buttons.

**Phones and tablets:** the same behaviours, with touch only and no keyboard. The button panel has larger buttons that are easy to tap and can be hidden. It works held either way up, and the layout adapts. The ticker stays readable on a small screen.

## Scope

**In:** one dog, one room, the behaviours above, philosopher mode with scrolling quotes, generated sound, and the start screen.

**Out:** other characters, people, a story, goals, score, levels, and photos or recorded sound. Nothing is loaded from the network.
