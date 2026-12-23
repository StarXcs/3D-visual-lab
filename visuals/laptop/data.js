// Everything the laptop visuals say. Numbers are typical for a current 14 inch business laptop, not limits.
// color lights the part up, deep is the panel behind white text.
export const jobs = {
  face: { name: 'You touch and see it', color: '#b79bff', deep: '#553a9c' },
  think: { name: 'Thinks', color: '#4aa8ff', deep: '#1c5fae' },
  store: { name: 'Remembers', color: '#ff7ab8', deep: '#94295c' },
  power: { name: 'Powers', color: '#ffb02e', deep: '#865000' },
  cool: { name: 'Cools', color: '#3fe0d0', deep: '#0c6663' },
  link: { name: 'Connects', color: '#8fe39a', deep: '#276339' },
  body: { name: 'Holds it together', color: '#c3d3e0', deep: '#43505c' }
};

// A piece is [name, what it does, where its label points (only if the middle is not a good spot)].
/* side:  'top' parts are reached with the laptop open, 'under' parts from below.
   needs: what has to come out first.    fixed: it can't be taken out.
   bench: where it lies once it is out (x, z, turn).    ex: where it floats in the exploded view.
   pieces: what it is made of. See model.js for the shapes. */
export const parts = {
  screen: {
    job: 'face', side: 'top', name: 'Screen', tag: 'Screen', ex: [0, -15, 0], layered: true,
    lead: 'A stack of thin layers that turns light into a picture.', facts: [['2.3 million', 'pixels at 1920 × 1200'], ['60 to 120', 'new pictures a second'], ['5 mm', 'the whole lid, screen included']],
    how: 'A white light shines from the back. In front of it, liquid crystals twist to let more or less light through. Every pixel has a red, a green and a blue dot, and your eye mixes them into one color. OLED screens skip the backlight, because their pixels glow by themselves.',
    link: 'One thin display cable runs from the motherboard past the hinge. It carries the picture and the power.',
    fail: 'Flickering that changes when you move the lid points to the display cable. Lines or dark blots point to the panel itself. Plug in an external monitor: if that looks fine, the rest of the laptop is OK.',
    swap: ['Often', 'Match the size, resolution and connector. Take the battery out first, even though the screen is on the other side.'],
    pieces: {
      glass: ['Front frame', 'The black edge hides the wiring around the picture. On touch screens a sheet of glass covers everything.', [-30, -.5, 34]],
      lcd: ['Picture layer (LCD)', 'Liquid crystals between two sheets of glass, thinner than a credit card. This is the layer that cracks.', [-28, -.45, 22]],
      edp: ['Screen electronics', 'A narrow circuit board that tells each row and column of pixels what to show, line by line.'],
      light: ['Backlight', 'A row of LEDs along one edge. A clear plate and thin films spread their light evenly. It is one of the biggest power users in a laptop.', [29.4, -.4, 32]],
      hinge: ['Hinges', 'Steel hinges with just enough friction to hold the lid at any angle. They pull on the case each time you open it, so cracks often start here.'],
      shell: ['Lid', 'The metal back. It keeps the thin panel from bending.', [30.8, 0, 18]]
    }
  },
  cam: {
    job: 'face', side: 'top', name: 'Webcam and microphones', tag: 'Webcam', ex: [0, -15, 0],
    lead: 'A tiny camera, two microphones and a light that tells on them.', facts: [['1080p', 'common on business laptops'], ['2', 'microphones that pick out your voice'], ['1 light', 'shows the camera is on']],
    how: 'The lens focuses light on a sensor smaller than a fingernail. Two microphones hear you at slightly different moments, which lets the software work out where you sit and turn down the rest of the room.',
    link: 'It sits on a small board above the screen and connects over USB inside the lid.',
    fail: 'Black picture? Check the shutter first, then the camera key, then the camera permission in Windows privacy settings.',
    swap: ['Sometimes', 'The part is cheap, but on many models the screen has to come out to reach it.'],
    pieces: {
      lens: ['Camera', 'Lens and sensor in one block, a few millimeters thick.'], ir: ['Infrared camera and light', 'Lets Windows Hello recognize your face, even in the dark. A flat photo doesn’t fool it, because it looks wrong in infrared.'],
      shutter: ['Privacy shutter', 'A slide that physically covers the lens. It does not mute the microphones.'], led: ['Camera light', 'Comes on whenever the camera runs.'], mics: ['Microphones', 'Two tiny holes, far apart on purpose.']
    }
  },
  keys: {
    job: 'face', side: 'top', name: 'Keyboard', tag: 'Keyboard', ex: [0, -7, 0], layered: true,
    lead: 'Eighty small switches in a space thinner than a pencil.', facts: [['1 to 1.5 mm', 'how far a key moves'], ['19 mm', 'from key to key, like a desktop keyboard'], ['Rows and columns', 'how it knows which key it was']],
    how: 'Under each key, two plastic arms cross like scissors and keep the cap level. A rubber dome pushes it back up. When you press, two printed contacts touch, and a controller sees which row met which column.',
    link: 'Two flat ribbon cables go to the motherboard: one for the keys, one for the backlight.',
    fail: 'One dead key is often dirt under the cap. A whole dead row points to the ribbon cable or a spill. After a spill, switch off at once, unplug, turn the laptop upside down and let it dry before you try it again.',
    swap: ['Depends', 'On some models it lifts out from the top. On thin ones it is riveted to the top case, and both get replaced together.'],
    pieces: {
      cap: ['Key cap', 'Clips onto the scissor. Pull it straight up from one side with a plastic pick, never with force.'], scissor: ['Scissor', 'Two crossed arms that keep the cap level, even when you hit a corner.'],
      dome: ['Rubber dome', 'The spring. It gives the small bump you feel, then pushes the key back up.'], sheet: ['Contact sheet', 'Printed silver lines. Pressing the dome joins two of them, and that is a key press.'], light: ['Backlight', 'A glowing sheet at the bottom. The letters are clear, so the light shines through them.']
    }
  },
  pad: {
    job: 'face', side: 'top', name: 'Trackpad', tag: 'Trackpad', ex: [0, 5, 7], needs: ['battery'], bench: [40.6, 14.6, 90], layered: true,
    lead: 'A sheet of glass that feels where your fingers are.', facts: [['A grid', 'of hidden wires under the glass'], ['Up to 5', 'fingers at the same time'], ['100+', 'position checks a second']],
    how: 'The wires under the glass hold a tiny electric charge. A finger draws some of it away, and the controller works out exactly where. Pressing down closes a small switch, or on newer models a motor fakes the click.',
    link: 'A ribbon cable to the motherboard. The trackpad sits right on top of the battery.',
    fail: 'If it lifts up or stops clicking, look at the battery below it first. A swollen battery pushes the trackpad up. Stop using the laptop and get the battery replaced.',
    swap: ['Usually yes', 'It comes out from below, once the battery is gone.'],
    pieces: { pglass: ['Glass', 'Etched to feel smooth, so a finger glides instead of sticking.'], sensor: ['Sensor board', 'Copper lines in two directions. Where they cross, the controller measures the charge.'], switch: ['Frame and switch', 'Holds the glass and clicks when you press it.'] }
  },
  power: {
    job: 'face', side: 'top', name: 'Power button', tag: 'Power button', ex: [0, -7, 0],
    lead: 'A polite request, not a power switch.', facts: [['Short press', 'wakes it or puts it to sleep'], ['About 10 s', 'forces it off when it hangs'], ['30 s', 'unplugged, clears leftover charge']],
    how: 'The button doesn’t connect the battery to anything. It tells a small chip, the embedded controller, to wake the rest. That chip is always awake, and it also runs charging, the fan and the lid sensor.',
    link: 'On business laptops the fingerprint reader is built in. The best ones compare your finger inside the reader, so Windows only hears yes or no.',
    fail: 'Nothing happens? Unplug the charger, hold the button for 30 seconds, plug in again and wait a minute. This fixes more dead laptops than you would think.',
    swap: ['Sometimes', 'It is a separate small part on many models. With a fingerprint reader, it may need to be paired again.'], pieces: { button: ['Button with fingerprint reader', 'One key for two jobs: it wakes the laptop and signs you in.'] }
  },
  ports: {
    job: 'link', side: 'top', name: 'Ports', tag: 'Ports', ex: [0, 0, 0],
    lead: 'Everything that plugs in, on two sides.', facts: [['100 W', 'charging over USB-C is common'], ['40 Gbps', 'over Thunderbolt 4 or USB4'], ['4K twice', 'the screens Thunderbolt 4 supports']],
    how: 'USB-C is only the shape of the plug. What a port can do depends on the chips behind it, so two that look the same can be very different. A small lightning bolt means Thunderbolt.',
    link: 'The left ports sit on the motherboard. The right ones are on a small extra board, joined by a ribbon cable.',
    fail: 'A plug that only charges at an angle is often just lint. Switch off, then clean the port gently with a wooden toothpick. A port that wobbles has broken solder.',
    swap: ['Left no, right yes', 'Ports on the motherboard are soldered. The small board on the right is a cheap swap.'],
    pieces: {
      usbc: ['USB-C with Thunderbolt', 'Power, data and pictures through one plug, either way up. One cable to a dock does it all.'], chglight: ['Charging light', 'Amber while charging, white when full on most models.'], hdmi: ['HDMI', 'For TVs, projectors and meeting rooms. Picture and sound, nothing else.'],
      usba: ['USB-A', 'The classic plug for sticks, mice and security keys. Fits on the third try.'], jack: ['Headphone jack', 'Headphones and microphone on one plug. No battery, no pairing.'], lock: ['Lock slot', 'Takes a steel cable, so nobody walks off with it.']
    }
  },
  deck: {
    job: 'body', side: 'top', at: [-21, 1.2, 14], name: 'Top case', tag: 'Palm rest', ex: [0, 0, 0],
    lead: 'The frame everything else is screwed to.', facts: [['Aluminum', 'cut from one block on this model'], ['8', 'threaded posts for the cover'], ['1 magnet', 'tells it that the lid is closed']],
    how: 'It has to stay stiff although it is hollowed out for the parts. A magnet in the lid and a sensor in this frame notice when you close it, and the laptop goes to sleep.',
    link: 'The keyboard, trackpad, motherboard and battery all fasten to it from below.', fail: 'Cracks near the hinge get worse every time you open the lid. Have them fixed early, before the hinge tears out.',
    swap: ['Yes, but last', 'Everything has to come out first. It is often sold together with the keyboard.'], pieces: { shell: ['Top case', 'What your hands rest on.'], frame: ['Inside of the frame', 'Posts, ribs and the back of the keyboard.'] }
  },
  screws: {
    job: 'body', side: 'under', name: 'Cover screws', tag: 'Screws', ex: [0, 47, 0],
    lead: 'Eight small screws hold the whole bottom on.', facts: [['8', 'on this model'], ['PH0 or T5', 'the usual screwdriver sizes'], ['1.5 to 2.5 mm', 'the thread, so go easy']],
    how: 'Shut down first. Sleep is not enough. Unplug the charger, lay the laptop on something soft and loosen the screws a little at a time.',
    link: 'They grip threaded posts in the top case.', fail: 'A stripped screw usually comes from a driver that is too small. Press down firmly while you turn.',
    swap: ['Yes', 'Keep them in order. Some are longer than others, and a long screw in a short hole can go through a circuit board.'], pieces: {}
  },
  cover: {
    job: 'body', side: 'under', name: 'Bottom cover', tag: 'Bottom cover', ex: [0, 37, 0], needs: ['screws'], bench: [0, -50],
    lead: 'Closes the case and lets the cooling breathe.', facts: [['Slots', 'where cool air goes in'], ['Rubber feet', 'keep a gap for that air'], ['Clips', 'hold the edges too']],
    how: 'The fan pulls air in through the slots. On a blanket or your lap the slots are blocked, so the laptop gets hot, loud and slow.',
    link: 'Screws and a row of plastic clips. Start at a corner near the hinge and slide a plastic pick along the edge.', fail: 'If it bulges or the laptop rocks on a flat table, the battery inside may be swollen. Stop using it.',
    swap: ['Yes', 'Never pry with a screwdriver. It slips, and behind the edge are cables and the battery.'], pieces: { lidplate: ['Bottom cover', 'Metal plate with air slots and feet.'] }
  },
  battery: {
    job: 'power', side: 'under', name: 'Battery', tag: 'Battery', ex: [0, 12, 11], needs: ['cover'], bench: [0, 36], frame: 1,
    lead: 'Four flat cells, and always the first part to unplug.', facts: [['57 Wh', 'about 8 hours of light work'], ['15.4 V', 'four cells in a row'], ['500 to 1,000', 'full charges until about 80% is left']],
    how: 'Lithium ions wander from one side of each cell to the other when you use it, and back when you charge. A small protection board watches voltage and temperature, and cuts off if something is wrong.',
    link: 'One plug on the motherboard. While it is in, parts of the board have power, even with the laptop switched off.',
    fail: 'Shorter runtime is normal aging. In Windows, run powercfg /batteryreport to see how much is left. Swelling is not normal: stop using and charging the laptop, don’t press on it, and have the battery replaced and recycled.',
    swap: ['Usually yes', 'A few screws or glue strips, and one plug. Never bend, squeeze or puncture it. A damaged cell can catch fire.'],
    pieces: { wrap: ['Label', 'Shows the voltage and capacity. A new battery has to match the voltage.'], cells: ['Cells', 'Soft pouches of lithium and carbon in thin foil. That is why they are flat, and why they swell when they go bad.'], guard: ['Protection board', 'Watches every cell, counts the charge and switches off in an emergency.'], plug: ['Plug', 'Pull it by the plug, never by the wires.'], frame: ['Frame', 'Keeps the soft cells from being squeezed.'] }
  },
  cooler: {
    job: 'cool', side: 'under', name: 'Fan and heat pipes', tag: 'Cooling', ex: [-3, 25, 0], needs: ['battery'], bench: [-41.5, -9, 90], frame: 1,
    lead: 'Moves the heat from the processor to the edge and blows it out.', facts: [['15 to 45 W', 'of heat to get rid of'], ['2 pipes', 'with a little liquid inside'], ['About 100 °C', 'where the CPU slows itself down']],
    how: 'A copper plate sits on the processor. The liquid in the pipes boils there, the vapor races to the thin fins at the edge, cools down, turns back to liquid and flows home. The fan blows the heat out of the back.',
    link: 'Four springy screws press the plate onto the processor. A small cable lets the motherboard set the fan speed.',
    fail: 'A loud fan, a hot case and sudden slowness usually mean dust in the fins. Blow it out in short bursts and hold the fan still while you do.',
    swap: ['Yes, as one piece', 'Clean off the old thermal paste and put on new. Loosen the four screws a little at a time, in the order printed on the plate.'],
    pieces: { grillplate: ['Fan cover', 'Air goes in through the round hole.'], blades: ['Fan', 'Forty thin blades. Many thin ones are quieter than a few wide ones.'], pipes: ['Heat pipes', 'Copper tubes pressed flat. They move heat many times faster than solid copper.'], fanplug: ['Fan cable', 'Power, and a signal back that says how fast it turns.'], housing: ['Fan housing', 'Guides the air through the fins.'], fins: ['Fins', 'A lot of surface in little space. This is where the dust collects.'], plate: ['Copper plate', 'Touches the processor and picks up its heat.'], paste: ['Thermal paste', 'Fills tiny gaps between plate and chip. Use new paste each time the cooler comes off.'] }
  },
  cpu: {
    job: 'think', side: 'under', name: 'Processor (CPU)', tag: 'CPU', ex: [0, 12, 0], needs: ['cooler'], fixed: true, on: 'board',
    lead: 'The chip that runs everything, with the graphics built in.', facts: [['8 to 16', 'cores in many laptops'], ['15 to 45 W', 'much less than a desktop'], ['1 package', 'CPU and graphics together']],
    how: 'Laptop chips mix fast cores for what you are doing right now with small, thrifty cores for the background. Most of the time only the small ones run, and that is what makes a battery last all day.',
    link: 'It talks directly to the memory, the SSD and the Thunderbolt ports. Everything slower goes through the second, smaller chip next to it.',
    fail: 'It rarely breaks. If it feels slow, it is usually too hot, or it is running on battery saver.', swap: ['No', 'It is soldered to the board. Choose well when you buy, because you can’t change it later.'],
    pieces: { cores: ['CPU and graphics', 'Billions of switches on a piece of silicon the size of a thumbnail.'], hub: ['Input and output', 'Looks after USB, Wi-Fi, sound and other slower things.'], base: ['Carrier', 'Leads thousands of tiny contacts out to solder balls underneath.'] }
  },
  ram: {
    job: 'store', side: 'under', name: 'Memory (RAM)', tag: 'Memory', ex: [2, 20, 0], needs: ['battery'], bench: [42.5, -4.6], on: 'board', frame: 1,
    lead: 'The desk where open work sits, ready to grab.', facts: [['16 to 32 GB', 'comfortable for office work'], ['2 slots', 'on this model'], ['SO-DIMM', 'the short laptop size']],
    how: 'Every open app and browser tab lives here, because it is far faster than the SSD. When it fills up, Windows moves things out to the SSD and the laptop feels slow.',
    link: 'Two sticks work side by side, which doubles the lanes to the processor.', fail: 'Blue screens, random crashes, or no picture with blinking lights. Take the sticks out, put them back in, then test them one at a time.',
    swap: ['Yes, on this one', 'Spread the two metal clips and the stick pops up. Many thin laptops have soldered memory instead, so check before you buy.'],
    pieces: { tag: ['Label', 'Type, size and speed. New memory has to match the type.'], pmic: ['Power chip', 'New with DDR5. It makes clean power right on the stick.'], chips: ['Memory chips', 'Billions of tiny cells. Each holds one bit as a charge that has to be refreshed all the time.'], rboard: ['Circuit board', 'Half as long as a desktop stick.'], contacts: ['Gold contacts', 'The notch is off-center, so it only fits one way.'], stick2: ['Second stick', 'Goes in the slot below, at the same slight angle.'] }
  },
  ssd: {
    job: 'store', side: 'under', name: 'SSD', tag: 'SSD', ex: [2, 20, -4], needs: ['battery'], bench: [43.5, -15.6], on: 'board', frame: 1,
    lead: 'Keeps Windows, your apps and your files when the power is off.', facts: [['7,000 MB/s', 'reading, with PCIe 4.0'], ['80 × 22 mm', 'what “2280” means'], ['1 screw', 'holds it']],
    how: 'Files are stored as trapped electric charge in flash chips. There are no moving parts, so a bump doesn’t hurt it.',
    link: 'An M.2 slot with four fast lanes straight to the processor.', fail: 'Files that won’t open, long freezes, or a laptop that doesn’t find Windows. Copy your files off at the first sign.',
    swap: ['Yes', 'The easiest upgrade. Before you open a work laptop, have its BitLocker recovery key ready, because some repairs make Windows ask for it.'],
    pieces: { sticker: ['Label', 'Often a thin heat spreader too, so leave it on.'], nand: ['Flash chips', 'Where your files really are.'], sdram: ['Cache', 'A small fast memory with the map of where everything is. Cheaper drives leave it out.'], sctrl: ['Controller', 'The manager. It spreads the writing over all cells, so none wears out early.'], sscrew: ['Screw', 'Tiny and easy to lose. The drive springs up when it is out.'], sboard: ['Circuit board', 'About the size of a stick of gum.'], m2edge: ['Connector', 'Slides into the slot at a slight angle, then folds down flat.'] }
  },
  wifi: {
    job: 'link', side: 'under', name: 'Wi-Fi card', tag: 'Wi-Fi', ex: [4, 20, -4], needs: ['battery'], bench: [38.5, -23.5], on: 'board', frame: 1,
    lead: 'Wi-Fi and Bluetooth on a card the size of a stamp.', facts: [['3 bands', '2.4, 5 and 6 GHz'], ['2 antennas', 'around the screen'], ['30 × 22 mm', 'for the whole radio']],
    how: 'It turns data into radio waves and back. With two antennas it can send two streams at once and pick whichever gets the better signal.',
    link: 'An M.2 slot, plus two thin antenna cables that run through the hinge into the lid. Metal blocks radio, so the antennas sit behind plastic.',
    fail: 'Bad reception after a repair? One of the tiny antenna plugs has probably popped off.', swap: ['Usually yes', 'Press the antenna plugs on straight until they click. On some thin laptops the radio is soldered.'],
    pieces: { shield: ['Metal shield', 'Keeps the radio and the rest of the laptop from disturbing each other.'], radio: ['Radio chip', 'Wi-Fi and Bluetooth in one.'], plugs: ['Antenna cables', 'Black and white, so you know which goes where.'], wboard: ['Card', 'The notch only fits a slot made for wireless cards.'] }
  },
  speakers: {
    job: 'face', side: 'under', at: [25.6, .3, 9], name: 'Speakers', tag: 'Speakers', ex: [0, 12, 7], needs: ['battery'], bench: [0, 36], frame: 1,
    lead: 'Two small boxes that use your desk to sound bigger.', facts: [['2', 'one on each side'], ['2 W', 'each, on most laptops'], ['Down', 'where many of them point']],
    how: 'A coil moves a thin cone back and forth. The sealed plastic box around it adds a little bass, and the sound bounces off the table toward you.',
    link: 'A thin pair of wires on each side, running around the battery.', fail: 'Crackling often comes from dust or a torn cone. If only one side works, check its plug, then the sound balance in Windows.',
    swap: ['Yes', 'Usually sold as a pair, with rubber washers that stop the case from buzzing.'], pieces: { cone: ['Cone', 'The part that moves the air. Don’t touch it.'], box: ['Sound box', 'The air inside works like a spring and makes the bass fuller.'], swire: ['Wires', 'Tucked into clips. Note how they run before you pull them out.'] }
  },
  io: {
    job: 'link', side: 'under', name: 'I/O board', tag: 'I/O board', ex: [-7, 12, 0], needs: ['battery'], bench: [-37, 13], frame: 1,
    lead: 'A small extra board for the ports on the other side.', facts: [['USB-A', 'and headphones'], ['1 ribbon', 'connects it'], ['Cheap', 'compared with a motherboard']],
    how: 'The motherboard doesn’t reach both edges. Instead of making it bigger, the maker adds this small board and joins the two with a flat cable.',
    link: 'One ribbon cable to the motherboard.', fail: 'Both ports on one side dead at the same time? Press the ribbon cable back into its connector first.',
    swap: ['Yes', 'Flip up the little lock on the connector before you pull the ribbon.'], pieces: { ribbon: ['Ribbon cable', 'Dozens of flat wires side by side. It only bends one way.'], usb: ['USB-A port', 'Soldered to this board, so a broken one costs little.'], audio: ['Headphone jack', 'Wears out from plugging. Good that it isn’t on the motherboard.'], iboard: ['Circuit board', 'Holds the ports and one small USB chip.'] }
  },
  coin: {
    job: 'power', side: 'under', name: 'Clock battery', tag: 'Clock battery', ex: [-5, 20, 3], needs: ['battery'], bench: [-37, 23], on: 'board', frame: 1,
    lead: 'A coin cell that keeps the time when everything else is off.', facts: [['3 V', 'like in a watch'], ['Years', 'it lasts, because it does so little'], ['1 job', 'keep the clock running']],
    how: 'With the main battery empty or unplugged, this cell keeps the clock going. Many new laptops leave it out and save a little of the main battery for that.',
    link: 'A two-wire plug on the motherboard.', fail: 'The date is wrong each time you start. That breaks more than the clock: secure websites complain, and Kerberos refuses sign-ins that are more than 5 minutes off.',
    swap: ['Yes', 'A standard cell, often wrapped in plastic with a wire. Enter the date again afterwards.'], pieces: { cell: ['Coin cell', 'Lithium, 3 volts.'], lead: ['Plug', 'Two wires, so it can sit where there is room.'] }
  },
  board: {
    job: 'link', side: 'under', name: 'Motherboard', tag: 'Motherboard', ex: [0, 12, 0], needs: ['battery', 'cooler', 'ram', 'ssd', 'wifi', 'coin', 'io'], bench: [4, -38], frame: 1,
    lead: 'Everything plugs into this one, or is soldered onto it.', facts: [['10 or so', 'layers of copper wiring inside'], ['1 shape', 'fits only its own model'], ['TPM', 'the chip that guards your keys']],
    how: 'Power comes in from the battery or charger, gets split into a dozen clean voltages, and thousands of copper lines carry data between the chips.',
    link: 'Battery, screen, keyboard, trackpad, speakers and fan each have their own plug on it.', fail: 'No light, no fan, no sound? Try another charger, then hold the power button for 30 seconds with the charger unplugged. If that doesn’t help, this board is the likely suspect.',
    swap: ['Yes, but expensive', 'The processor comes with it. So does a new TPM, which means BitLocker will ask for the recovery key.'],
    pieces: { vrm: ['Voltage regulators', 'Turn 20 volts from the charger into the roughly 1 volt the processor wants.'], tpm: ['TPM', 'A security chip. It holds the BitLocker keys and only gives them out if the start-up looks right. In many laptops it is built into the processor.'], ec: ['Embedded controller', 'The night guard. Always on, it handles the power button, charging, fan and keyboard.'], uefi: ['UEFI chip', 'The first program that runs. It checks the hardware, then starts Windows.'], slots: ['Slots', 'For memory, SSD and Wi-Fi. Each has its own shape.'], jacks: ['Port sockets', 'USB-C and HDMI, soldered right to the edge.'], pcb: ['Circuit board', 'About ten layers of copper and glass fiber, pressed into one.'] }
  }
};

export const order = ['screen', 'cam', 'keys', 'pad', 'power', 'ports', 'deck', 'screws', 'cover', 'battery', 'cooler', 'cpu', 'ram', 'ssd', 'wifi', 'speakers', 'io', 'coin', 'board'];
export const topside = ['screen', 'cam', 'keys', 'pad', 'power', 'ports', 'deck'];
export const inside = ['battery', 'cooler', 'cpu', 'ram', 'ssd', 'wifi', 'speakers', 'io', 'coin', 'board'];
export const teardown = ['screws', 'cover', 'battery', 'cooler', 'ram', 'ssd', 'wifi', 'coin', 'io', 'speakers', 'board', 'pad']; // the order that always works

// Practice: [question, answer, why]
export const quiz = [
  ['A colleague’s trackpad is lifting out of the case. What is the real problem?', 'battery', 'A swollen battery pushes up from below. Stop using and charging the laptop, and have the battery replaced.'],
  ['Which part do you unplug before you touch anything else inside?', 'battery', 'While it is plugged in, parts of the board have power, even with the laptop switched off.'],
  ['The fan is loud, the case is hot and everything has slowed down. Where is the dust?', 'cooler', 'It collects in the fins. Blow it out in short bursts and hold the fan still.'],
  ['The laptop has terrible reception since someone opened it. Where do you look?', 'wifi', 'One of the two antenna plugs has probably popped off the card.'],
  ['The date is wrong after every start, and signing in to the domain fails.', 'coin', 'The clock battery is empty. Kerberos refuses a clock that is more than 5 minutes off.'],
  ['The picture flickers when you move the lid.', 'screen', 'Moving the lid moves the display cable in the hinge. The cable or its plug is loose or worn.'],
  ['Which part holds the files you want back from a dead laptop?', 'ssd', 'Take it out and read it in another computer. If BitLocker is on, you need the recovery key.'],
  ['Forty browser tabs are open and everything crawls. What is full?', 'ram', 'When memory runs out, Windows moves things to the much slower SSD.'],
  ['It is soldered on, so you can’t upgrade it later.', 'cpu', 'Choose the processor well when you buy. It stays for the life of the laptop.'],
  ['After replacing this part, BitLocker asks for the recovery key.', 'board', 'A new motherboard brings a new TPM, and that chip doesn’t know the old keys.'],
  ['The headphone jack and the USB-A port died at the same moment.', 'io', 'Both sit on the small I/O board. Check its ribbon cable first.'],
  ['A whole row of keys stopped working after a spill.', 'keys', 'Keys are read in rows and columns. A dead row means a broken line in the contact sheet or a loose ribbon.'],
  ['Blue screens and random crashes. Which part do you reseat first?', 'ram', 'Take the sticks out, put them back in, then test one at a time.'],
  ['The laptop gets hot when it sits on a blanket. What is being blocked?', 'cover', 'The slots in the bottom cover let the cool air in.'],
  ['Only the left side makes a sound.', 'speakers', 'Check the plug of the right speaker, then the balance in the Windows sound settings.']
];
