// Everything the PC visuals say. Numbers are typical for a current desktop, not limits.
// color lights the part up, deep is the panel behind white text.
export const jobs = {
  think: { name: 'Thinks', color: '#4aa8ff', deep: '#1c5fae' },
  store: { name: 'Remembers', color: '#ff7ab8', deep: '#94295c' },
  link: { name: 'Connects', color: '#c3d3e0', deep: '#43505c' },
  power: { name: 'Powers', color: '#ffb02e', deep: '#865000' },
  cool: { name: 'Cools', color: '#3fe0d0', deep: '#0c6663' }
};

// out = where it goes when the PC is taken apart. open = how it is shown up close (turn, view size, camera).
export const parts = {
  cpu: {
    job: 'think', name: 'Processor (CPU)', tag: 'CPU', out: [0, 5, 18], open: { rot: [-52, 0, 0], yaw: 26, pitch: 12 },
    lead: 'Runs the instructions that make everything happen.', facts: [['5 GHz', 'about 5 billion ticks a second'], ['6 to 24', 'cores working side by side'], ['65 to 250 W', 'turned almost entirely into heat']],
    how: 'Each core repeats one loop: fetch an instruction, work out what it means, do it, store the result. Apps feel instant because this happens billions of times a second.',
    link: 'Talks directly to memory, the graphics card and the main SSD. Everything else goes through the chipset.',
    fail: 'Sudden shutdowns or slowdowns usually mean heat, so check the cooler first. A CPU that dies on its own is rare.',
    buy: 'Clock speed helps single tasks, cores help many at once. The socket has to match the motherboard.', ladder: true,
    pieces: {
      lid: ['Metal lid', 'Protects the silicon and spreads heat evenly to the cooler. The thermal paste goes on top of it.'],
      cache: ['Cache', 'A small, extremely fast memory on the chip. It keeps what the cores will probably need next, so they don’t wait for RAM.'],
      cores: ['Cores', 'Each core is a complete worker that runs its own instructions. Eight cores can work on eight things at the same moment.'],
      ctrl: ['Memory and I/O controller', 'The front desk of the chip. It runs the lanes to RAM, the graphics card and the SSD.'],
      substrate: ['Substrate', 'The small circuit board that fans thousands of tiny chip connections out to contacts big enough for a socket.'],
      pads: ['Contact pads', 'Gold-plated pads that press on springy pins in the socket. Bent pins or dirt here can stop a PC from starting.']
    }
  },
  cooler: {
    job: 'cool', name: 'CPU cooler', tag: 'CPU cooler', out: [-3, 12, 38], open: { rot: [0, 0, 0], yaw: 42, pitch: 18 },
    lead: 'Carries heat off the processor and blows it away.', facts: [['Up to 250 W', 'a big air cooler can handle'], ['60 to 85 °C', 'normal CPU under load'], ['About 100 °C', 'where a CPU slows itself down']],
    how: 'Heat pipes hold a little liquid. It boils at the hot end, the vapour races to the cool fins, turns back to liquid and flows home. No pump needed.',
    link: 'Clamps onto the CPU. Its fan plugs into the CPU_FAN header, so the motherboard can speed it up as the chip warms.',
    fail: 'A stopped fan, dried paste or a loose mount shows up as high temperatures, loud fans and shutdowns under load.',
    buy: 'Check three things: it fits the socket, it fits the case height, and it is rated for the wattage of your CPU.',
    pieces: {
      paste: ['Thermal paste', 'Fills microscopic gaps between the CPU lid and the cooler. Air trapped there would hold the heat in.'],
      base: ['Base plate', 'Copper pressed flat against the CPU. It picks up the heat and passes it to the pipes.'],
      pipes: ['Heat pipes', 'Sealed copper tubes with a little liquid inside. They move heat many times faster than solid copper.'],
      fins: ['Fins', 'Forty thin plates give the heat a huge surface to leave from. Dust between them is the most common cooling problem.'],
      cfan: ['Fan', 'Pushes cool air through the fins toward the back of the case. The motherboard sets its speed.']
    }
  },
  ram: {
    job: 'store', name: 'Memory (RAM)', tag: 'RAM', out: [7, 5, 22], open: { rot: [180, -60, 90], yaw: 20, pitch: 12 },
    lead: 'The desk where open work sits, ready to grab.', facts: [['16 to 64 GB', 'space for everything open now'], ['90 GB/s', 'two DDR5 sticks together'], ['80 ns', 'to fetch one item']],
    how: 'Every bit is a tiny charge in a cell that leaks, so the whole memory is refreshed many times a second. Cut the power and it forgets everything.',
    link: 'Wired straight to the CPU. Two matching sticks double the lanes, which is why they go in slots 2 and 4.',
    fail: 'Random crashes, blue screens or no start at all. Reseat the sticks, then try them one at a time.',
    buy: 'Buy a matched pair of the type your board takes. DDR4 and DDR5 don’t fit each other’s slots.',
    pieces: {
      spreader: ['Heat spreader', 'Metal covers that even out the warmth and protect the chips.'],
      pmic: ['Power chip', 'New with DDR5. It makes clean power right on the stick instead of on the motherboard.'],
      chips: ['Memory chips', 'Billions of tiny cells, each holding one bit as a charge.'],
      rboard: ['Circuit board', 'Keeps every wire to the chips the same length, so all bits arrive together.'],
      contacts: ['Gold contacts', 'Slide into the slot. The notch is off-centre, so a stick only fits one way round.'],
      bar: ['Light bar', 'Decoration only. It does nothing for speed.'],
      stick2: ['Second stick', 'The CPU reads both sticks at once. That is called dual channel, and it doubles the bandwidth.']
    }
  },
  ssd: {
    job: 'store', name: 'NVMe SSD', tag: 'SSD', out: [0, -1, 22], open: { rot: [-34, 0, 0], yaw: 26, pitch: 14 },
    lead: 'Keeps Windows, apps and files, even without power.', facts: [['7 GB/s', 'and up to 14 on the newest'], ['0.06 ms', 'to find a file'], ['1 to 4 TB', 'common sizes']],
    how: 'Flash cells trap electrons behind an insulator, so the data stays for years without power. Nothing moves, so it finds any file almost instantly.',
    link: 'Plugs flat into an M.2 slot and uses four PCI Express lanes straight to the CPU.',
    fail: 'Files that won’t open, freezes, or a drive that vanishes from the list. Back up at the first sign. SMART tools show its health.',
    buy: 'Check that the slot supports NVMe and the same PCI Express generation. Leave some space free, because full SSDs slow down.',
    pieces: {
      sctrl: ['Controller', 'The SSD’s own small computer. It decides where data goes, spreads the wear and fixes errors.'],
      sdram: ['DRAM cache', 'Holds the map of where everything is stored. Cheaper drives borrow a little of the PC’s RAM instead.'],
      nand: ['NAND flash', 'The storage itself: cells stacked in hundreds of layers inside each chip.'],
      sboard: ['Board', 'Only 22 mm wide and 80 mm long, which is why this size is called 2280.'],
      m2edge: ['M.2 connector', 'Carries data and power through one edge, so there are no cables.']
    }
  },
  gpu: {
    job: 'think', name: 'Graphics card (GPU)', tag: 'Graphics card', out: [6, -5, 44], open: { rot: [-58, 0, 0], yaw: 26, pitch: 14 },
    lead: 'Draws every pixel, and does huge amounts of math at once.', facts: [['Thousands', 'of small cores'], ['8 to 24 GB', 'of its own memory'], ['150 to 600 W', 'the hungriest part']],
    how: 'A CPU has a few clever cores. A GPU has thousands of simple ones doing the same step on different data. That suits pixels, video and AI.',
    link: 'Sits in the x16 slot with 16 PCI Express lanes to the CPU. The monitor plugs into the card, not the motherboard.',
    fail: 'Strange colours, driver crashes or no picture. Check the power cable and that the card is fully seated.',
    buy: 'Measure the case, check the power supply’s wattage and connector, and get enough video memory for your screen.',
    pieces: {
      gfans: ['Fans', 'Push air through the heatsink. Many cards stop them completely when idle.'],
      shroud: ['Shroud', 'Steers the air from the fans down into the fins instead of letting it escape.'],
      gsink: ['Heatsink', 'Fins and heat pipes, the same idea as the CPU cooler but laid flat.'],
      gchip: ['GPU chip', 'The processor of the card, with thousands of cores in groups that work in step.'],
      vram: ['Video memory (VRAM)', 'Holds the textures and the frame being drawn. It sits right next to the chip, because distance costs speed.'],
      gvrm: ['Power stages', 'Turn 12 volts into about 1 volt at hundreds of amps for the chip.'],
      gboard: ['Circuit board', 'Often much shorter than the cooler above it.'],
      gedge: ['PCI Express edge', 'Carries data, plus up to 75 watts of power.'],
      gpower: ['Power connector', 'Brings the rest of the power, up to 600 watts on the newest type. Push it in until no gap is left. A loose plug can melt.'],
      backplate: ['Backplate', 'Stiffens the card and protects the back of the board.'],
      outputs: ['Video outputs', 'DisplayPort and HDMI. This is where the monitor cable goes.']
    }
  },
  board: {
    job: 'link', name: 'Motherboard', tag: 'Motherboard', at: [2, 21, -6.6], out: [0, 0, 0], open: { rot: [0, 0, 0], yaw: 30, pitch: 16 },
    lead: 'Connects every part, and gives each one clean power.', facts: [['30 × 24 cm', 'standard ATX size'], ['6 to 8', 'layers of copper wiring'], ['16 + 4', 'fast lanes for card and SSD']],
    how: 'It is a stack of wiring layers glued together. Thin copper traces carry data between parts. Thicker sheets carry power.',
    link: 'Everything plugs in here. It decides which CPUs, how much RAM and how many drives you can have.',
    fail: 'No signs of life with a good power supply, or ports that stop working. Look at the small debug lights near the RAM.',
    buy: 'Start from the CPU socket, then count what you need: M.2 slots, USB ports, Wi-Fi.',
    pieces: {
      socket: ['CPU socket', 'Holds the processor and connects more than a thousand pins. The lever clamps it down, so never push.'],
      dimm: ['Memory slots', 'Four slots in two channels. With two sticks, use slots 2 and 4 counting from the CPU.'],
      vrm: ['Voltage regulators (VRM)', 'Turn 12 volts into the roughly 1 volt the CPU needs, and adjust it thousands of times a second. They get hot, so they wear heatsinks.'],
      chipset: ['Chipset', 'The junction for slower traffic: USB, SATA, network, sound and extra slots.'],
      pcie: ['PCI Express slots', 'The long one at the top is for the graphics card. Shorter ones take network, sound or capture cards.'],
      m2slot: ['M.2 slot', 'Where the SSD slides in. The one nearest the CPU is usually the fastest.'],
      io: ['Rear ports', 'USB, network, sound and video. The video ports here only work if the CPU has built-in graphics.'],
      uefi: ['UEFI chip', 'Holds the first program that runs. It wakes the parts, checks Secure Boot and starts Windows. People still call it the BIOS.'],
      battery: ['Coin battery', 'Keeps the clock running when the PC is unplugged. If the date keeps resetting, replace this CR2032.'],
      atx: ['24-pin power', 'The main feed from the power supply.'],
      eps: ['CPU power', 'A separate 8-pin feed for the processor. Forget it and the PC lights up but won’t start.'],
      sata: ['SATA ports', 'For hard drives and older SSDs.'],
      fp: ['Front panel pins', 'Tiny pins for the power button and lights. The manual shows which wire goes where.'],
      pcb: ['Circuit board', 'Several wiring layers pressed into one board, with the parts soldered on top.']
    }
  },
  hdd: {
    job: 'store', name: 'Hard drive (HDD)', tag: 'Hard drive', out: [16, -1, 26], open: { rot: [34, 0, 0], yaw: 26, pitch: 14 },
    lead: 'Cheap space for big files. Slow, because it moves.', facts: [['250 MB/s', 'about 28 times slower than an NVMe SSD'], ['8 ms', 'to move and find a file'], ['4 to 24 TB', 'lots of space for the price']],
    how: 'Discs spin 120 times a second while an arm swings a tiny head across them. The head flies nanometres above the surface and reads magnetic spots.',
    link: 'Two cables: SATA for data to the motherboard, and SATA power from the power supply.',
    fail: 'Clicking or grinding, very slow opening, missing files. Stop using it and copy your data off first.',
    buy: 'Good for backups and video. Put Windows and apps on an SSD.',
    pieces: {
      hlid: ['Lid', 'Keeps dust out. One speck can crash a head, so never open a drive you still need.'],
      arm: ['Arm and heads', 'Swings across the discs in milliseconds. This movement is why hard drives are slow.'],
      spindle: ['Spindle motor', 'Turns the discs at a steady 7,200 rounds a minute.'],
      platters: ['Platters', 'Mirror-smooth discs with a magnetic coating. Both sides store data.'],
      hbody: ['Body', 'A rigid metal tray that holds everything exactly in line.'],
      hboard: ['Controller board', 'Runs the motor and arm, and turns magnetic signals into files.']
    }
  },
  psu: {
    job: 'power', name: 'Power supply (PSU)', tag: 'Power supply', out: [-30, 0, 10], open: { rot: [0, 0, 0], yaw: 32, pitch: 24 },
    lead: 'Turns wall power into the steady 12 volts a PC runs on.', facts: [['12 V', 'feeds nearly everything'], ['650 to 1000 W', 'for a PC with a graphics card'], ['About 90 %', 'efficient at 80 PLUS Gold']],
    how: 'It chops the wall’s power on and off tens of thousands of times a second. At that speed a small transformer is enough to bring the voltage down.',
    link: 'Feeds the motherboard, CPU, graphics card and drives, each through its own cable.',
    fail: 'No start, or a PC that switches off under load. Test with another power supply. Never open one: the capacitors can hold a dangerous charge after you unplug it.',
    buy: 'Buy quality here. Add up CPU and graphics card, then leave about 30 % spare. Never mix cables from another model.',
    pieces: {
      pfan: ['Fan', 'Pulls air over the hot parts. Many stop completely at low load.'],
      inlet: ['Wall socket and switch', 'Mains power enters here. Switch it off and unplug before you touch anything inside the PC.'],
      filter: ['Input filter', 'Coils and capacitors that keep electrical noise from going in or out.'],
      switches: ['Switching transistors', 'Chop the power at high speed. They sit on the metal fins because they get hot.'],
      caps: ['Main capacitors', 'Store about 400 volts and cover tiny gaps in the wall power. They stay charged after unplugging, which is why nobody should open a power supply.'],
      transformer: ['Transformer', 'Brings the voltage down, and keeps mains power completely separate from the PC side.'],
      pboard: ['Circuit board', 'High voltage on one side, safe low voltage on the other.'],
      pout: ['Cable sockets', 'Modular: you plug in only the cables you need. The layout differs between brands.'],
      pshell: ['Housing', 'Grounded metal that keeps fingers and electrical noise where they belong.']
    }
  },
  fans: {
    job: 'cool', name: 'Case fans', tag: 'Case fans', at: [20, 33.2, 3], out: [15, 0, 6], open: { rot: [0, 0, 0], yaw: 40, pitch: 14 },
    lead: 'Keep fresh air moving through the whole case.', facts: [['120 mm', 'the most common size'], ['500 to 1500', 'turns a minute'], ['Front to back', 'the usual direction']],
    how: 'Front fans pull cool air in, the rear fan pushes warm air out. Slightly more in than out keeps dust from creeping in through gaps.',
    link: 'Plug into fan headers on the motherboard, which speeds them up when parts get warm.',
    fail: 'Rattling, or everything running hot. Clean the filters first.',
    buy: 'Larger fans move the same air more quietly. Get the 4-pin kind, because its speed can be controlled properly.',
    pieces: {
      intake: ['Front fans (in)', 'Bring in cool room air through the front filter.'],
      exhaust: ['Rear fan (out)', 'Throws warm air out right behind the CPU cooler.']
    }
  },
  cables: {
    job: 'power', name: 'Cables', tag: 'Cables', at: [6.4, 26, -8], out: [0, 0, 0], open: { rot: [0, 0, 0], yaw: 34, pitch: 12 },
    lead: 'Four cables do most of the work.', facts: [['24-pin', 'main board power'], ['8-pin', 'CPU power'], ['12V-2x6', 'graphics card power']],
    how: 'Each plug has its own shape, so it only fits where it belongs. Several thin wires share the current, because one thin wire would overheat.',
    link: 'Run from the power supply behind the motherboard and come out next to each part.',
    fail: 'A half-inserted plug is a classic cause of a PC that won’t start. Push until the clip clicks.',
    buy: 'Use only the cables that came with your power supply.',
    pieces: {
      c24: ['24-pin cable', 'Feeds the motherboard and everything on it.'],
      ceps: ['CPU cable', 'Goes to the top corner of the board, next to the processor.'],
      cgpu: ['Graphics card cable', 'Carries the most power in the PC. Don’t bend it sharply near the plug.'],
      csata: ['SATA cables', 'The blue one carries data. The dark one carries power.']
    }
  },
  case: {
    job: 'link', name: 'Case', tag: 'Case', at: [19, 44.6, 9], out: [0, 0, -16], open: { rot: [0, 0, 0], yaw: 34, pitch: 14 },
    lead: 'Holds everything in place and guides the air.', facts: [['Mid tower', 'fits a full-size ATX board'], ['Steel', 'grounds and shields the parts'], ['Left side', 'the one you open']],
    how: 'The motherboard screws onto small standoffs, so its back never touches metal. Cables hide behind it, which keeps the airflow clear.',
    link: 'The power button and front USB ports connect to pins on the motherboard.',
    fail: 'Dust filters clog. Clean them every few months.',
    buy: 'Check graphics card length, cooler height and board size against the case’s limits.',
    pieces: {
      glass: ['Glass panel', 'Tempered glass. Lay it on something soft, never on tile.'],
      screws: ['Thumb screws', 'Hold the side panel. No tools needed.'],
      front: ['Mesh front', 'Lets the front fans breathe and catches dust.'],
      power: ['Power button and USB', 'The button only sends a short signal. It doesn’t switch the power itself.'],
      slots: ['Slot covers', 'Remove two of these to make room for the graphics card.'],
      frame: ['Frame', 'Steel body with room behind the motherboard for cables.']
    }
  }
};
export const order = ['cpu', 'cooler', 'ram', 'gpu', 'ssd', 'hdd', 'board', 'psu', 'fans', 'cables', 'case'];

// If one CPU tick lasted a second. Based on 5 GHz: cache 1 ns, RAM 80 ns, SSD 60 µs, hard drive 8 ms.
export const ladder = [['Cache', '5 seconds', 8], ['RAM', '7 minutes', 28], ['SSD', '3.5 days', 62], ['Hard drive', '1.3 years', 100]];

export const kinds = { data: ['Data', '#3fb4ff', '#a5ecff'], power: ['Power', '#ff9412', '#ffd584'], heat: ['Heat', '#ff2a10', '#ff8a30'], air: ['Air', '#38c6ff', '#ff8242'], signal: ['Signal', '#dff8ff', '#ffffff'] };

// How it works. on = routes that light up, hot = parts (or part.piece) that matter in this step.
export const stories = [
  { id: 'start', name: 'Press power', steps: [
    { t: 'You press the button', kind: 'signal', on: ['button'], hot: ['case.power', 'board'], p: 'The button briefly joins two pins on the motherboard. That is all it does. A tiny standby current was already there to notice it.' },
    { t: 'The board wakes the power supply', kind: 'signal', on: ['pson'], hot: ['psu', 'board.chipset', 'board.atx'], p: 'The motherboard pulls one wire low on the 24-pin cable. That tells the power supply to turn on fully.' },
    { t: 'Power comes up', kind: 'power', on: ['wall', 'p24', 'peps'], hot: ['psu', 'cables', 'board'], p: 'The power supply makes 12 volts, waits until it is steady, then sends a “power good” signal. Nothing starts before that.' },
    { t: 'The CPU gets its 1 volt', kind: 'power', on: ['vrm'], hot: ['board.vrm', 'board.eps', 'cpu'], p: 'The regulators around the socket turn 12 volts into about 1 volt. The processor starts running.' },
    { t: 'First instructions', kind: 'data', on: ['uefi', 'chipcpu'], hot: ['board.uefi', 'board.chipset', 'cpu'], p: 'The CPU always looks in the same place first: the UEFI chip. The program there knows how to wake everything else.' },
    { t: 'Check the parts', kind: 'data', on: ['cpuram', 'cpugpu', 'cpuchip'], hot: ['cpu', 'ram', 'gpu', 'board.chipset'], p: 'It tests memory, finds the graphics card and looks for drives. This is POST, the power-on self-test. Beeps or debug lights mean it stopped here.' },
    { t: 'Load Windows', kind: 'data', on: ['ssdcpu', 'cpuram'], hot: ['ssd', 'cpu', 'ram'], p: 'UEFI finds the boot loader on the SSD. Secure Boot checks its signature, then Windows is copied into memory.' },
    { t: 'The sign-in screen', kind: 'data', on: ['cpugpu', 'screen'], hot: ['cpu', 'gpu', 'outside.monitor'], p: 'Windows starts its drivers, the graphics card draws the screen and you can sign in. With an SSD this takes well under a minute.' } ] },
  { id: 'app', name: 'Open an app', steps: [
    { t: 'You double-click', kind: 'signal', on: ['usbin', 'chipcpu'], hot: ['outside.keys', 'board.io', 'board.chipset', 'cpu'], p: 'The mouse sends a few bytes over USB. They pass through the chipset and reach the CPU within milliseconds.' },
    { t: 'The CPU asks the SSD', kind: 'data', on: ['cpussd'], hot: ['cpu', 'ssd'], p: 'Windows works out which files the app needs and sends the request over PCI Express.' },
    { t: 'Files move into memory', kind: 'data', on: ['ssdcpu', 'cpuram'], hot: ['ssd', 'cpu', 'ram'], p: 'The SSD sends the files through the CPU’s memory controller into RAM. The cores can do other work meanwhile.' },
    { t: 'The app runs', kind: 'data', on: ['ramcpu', 'cpuram'], hot: ['cpu', 'ram'], p: 'The CPU pulls instructions from RAM into its cache and runs them. From here on, RAM matters more than the SSD.' },
    { t: 'The window appears', kind: 'data', on: ['cpugpu', 'vram', 'screen'], hot: ['cpu', 'gpu', 'outside.monitor'], p: 'The CPU describes the window, the graphics card draws it and sends the picture to the monitor.' } ] },
  { id: 'frame', name: 'Draw a game frame', steps: [
    { t: 'Work out what happens', kind: 'data', on: ['ramcpu', 'cpuram'], hot: ['cpu', 'ram'], p: 'The CPU reads your input and updates the world: who moved, what got hit. At 60 frames a second, everything on this list has to fit in 16.7 ms.' },
    { t: 'Send the drawing list', kind: 'data', on: ['cpugpu'], hot: ['cpu', 'gpu'], p: 'The CPU tells the graphics card what to draw. If the CPU can’t keep up here, a faster graphics card won’t help.' },
    { t: 'Thousands of cores draw', kind: 'data', on: ['vram'], hot: ['gpu'], p: 'The GPU pulls shapes and textures from its own memory and colours millions of pixels at the same time.' },
    { t: 'Show it', kind: 'data', on: ['screen'], hot: ['gpu', 'outside.monitor'], p: 'The finished frame leaves through DisplayPort or HDMI, and the next one is already being drawn.' } ] },
  { id: 'save', name: 'Save a file', steps: [
    { t: 'Your work is only in RAM', kind: 'data', on: ['ramcpu'], hot: ['ram', 'cpu'], p: 'Until you save, it lives in memory. A power cut now would lose it.' },
    { t: 'Save to the SSD', kind: 'data', on: ['cpussd'], hot: ['cpu', 'ssd'], p: 'The data goes over PCI Express to the SSD. Its controller chooses the cells and writes them.' },
    { t: 'Copy to the hard drive', kind: 'data', on: ['cpuchip', 'chiphdd'], hot: ['cpu', 'board.chipset', 'board.sata', 'hdd'], p: 'A backup takes the slower road: through the chipset and a SATA cable to the spinning discs. Two copies on two drives beat one.' } ] },
  { id: 'power', name: 'Follow the power', steps: [
    { t: 'From the wall', kind: 'power', on: ['wall'], hot: ['psu'], p: 'Mains power enters at the back. The power supply turns it into 12 volts and keeps the dangerous side sealed inside.' },
    { t: 'To the motherboard', kind: 'power', on: ['p24'], hot: ['psu', 'cables.c24', 'board'], p: 'The 24-pin cable feeds the board: memory, chipset, SSD, USB ports and fans.' },
    { t: 'To the processor', kind: 'power', on: ['peps', 'vrm'], hot: ['psu', 'cables.ceps', 'board.vrm', 'cpu'], p: 'The CPU has its own cable. At 1 volt, 200 watts means about 200 amps, so the voltage only drops right beside the chip.' },
    { t: 'To the graphics card', kind: 'power', on: ['pgpu'], hot: ['psu', 'cables.cgpu', 'gpu'], p: 'The slot gives at most 75 watts. The rest, often several hundred, comes through this cable.' },
    { t: 'To the drives', kind: 'power', on: ['psata'], hot: ['psu', 'cables.csata', 'hdd'], p: 'A hard drive needs under 10 watts, most of it to spin the discs.' } ] },
  { id: 'heat', name: 'Follow the heat', steps: [
    { t: 'Heat leaves the CPU', kind: 'heat', on: ['heat'], hot: ['cpu', 'cooler'], p: 'Almost every watt becomes heat in an area the size of a fingernail. Paste and copper move it into the heat pipes, and the pipes carry it to the fins.' },
    { t: 'Air carries it away', kind: 'air', on: ['air'], hot: ['cooler', 'fans'], p: 'Cool air enters at the front, picks up heat from the fins and leaves warm at the back.' },
    { t: 'The graphics card too', kind: 'air', on: ['gheat', 'gair'], hot: ['gpu', 'fans'], p: 'It makes the most heat of all. Its fans take cool air from below and push it up through the card, then the case fans take over.' },
    { t: 'When it gets too hot', kind: 'heat', on: ['heat', 'vrm'], hot: ['cpu', 'cooler', 'board.vrm'], p: 'Near 100 °C the CPU slows itself down to survive. If that isn’t enough, the PC switches off. Dust is the usual cause.' } ] }
];

// Building it. add = what goes in now, from = where it comes from.
export const assembly = [
  { t: 'Start with the motherboard', add: ['board'], from: [0, 0, 26], p: 'Lay it on its cardboard box, outside the case. It is much easier to fit the small parts here.', warn: 'Static can kill parts. Touch bare metal before you start, and work with the power unplugged.' },
  { t: 'Drop in the processor', add: ['cpu'], from: [0, 0, 16], p: 'Lift the lever, match the small triangle on the CPU with the one on the socket and lower it in. Close the lever.', warn: 'It should fall into place by itself. Never push, because the pins bend easily.' },
  { t: 'Click in the memory', add: ['ram'], from: [0, 0, 18], p: 'Use slots 2 and 4, counting from the CPU. Line up the notch and press both ends until the clips snap shut.', warn: 'Half-seated memory is the most common reason a new PC won’t start.' },
  { t: 'Slide in the SSD', add: ['ssd'], from: [8, 0, 12], p: 'Push it into the M.2 slot at a slant, press it flat and hold it down with the tiny screw or latch.', warn: 'If the board has a heatsink for it, peel the film off the pad first.' },
  { t: 'Mount the cooler', add: ['cooler'], from: [0, 0, 30], p: 'Put a pea-sized dot of paste on the CPU. Lower the cooler and tighten the screws a little at a time, in a cross pattern. Plug its fan into CPU_FAN.', warn: 'Peel the plastic film off the base. It is easy to miss, and the CPU will overheat.' },
  { t: 'Prepare the case', add: ['case'], from: [0, 0, 0], bench: true, p: 'Take off the side panels. Check that the brass standoffs match the holes in your motherboard.', warn: 'A standoff in the wrong place can short the board.' },
  { t: 'Fit the power supply', add: ['psu'], from: [0, 0, 32], bench: true, p: 'Slide it into the bottom and screw it to the back. Plug in only the cables you need, before it gets tight.', warn: 'Use only the cables that came with it, and never open it.' },
  { t: 'Check the fans', add: ['fans'], from: [22, 0, 0], bench: true, p: 'Front fans blow in, the rear fan blows out. Air leaves on the side where you see the frame’s struts.', warn: 'If all fans blow the same way in or out, the air has nowhere to go.' },
  { t: 'Board into the case', add: [], p: 'Lower the board onto the standoffs with its ports lined up at the back. Start all nine screws loosely, then tighten them gently.', warn: 'Snug is enough. Too tight can crack the board.' },
  { t: 'Add the hard drive', add: ['hdd'], from: [0, 0, 28], p: 'Slide it into its tray. It needs two cables: SATA data and SATA power.', warn: 'Skip this step if the SSD is all you need.' },
  { t: 'Seat the graphics card', add: ['gpu'], from: [0, 0, 32], p: 'Remove two slot covers at the back. Press the card into the top long slot until it clicks, then screw it to the case.', warn: 'Heavy cards sag. A small support stand protects the slot.' },
  { t: 'Connect the cables', add: ['cables'], from: [0, 0, 0], p: '24-pin to the board, 8-pin to the CPU corner, the graphics card cable, SATA, then the tiny front panel wires.', warn: 'Push each plug until it clicks. A missing CPU cable is the classic “lights on, no picture”.' },
  { t: 'First start', add: ['glass'], from: [0, 0, 30], on: ['screen'], p: 'Plug the monitor into the graphics card and switch on. In UEFI, check that all memory shows up, turn on XMP or EXPO, and look at the CPU temperature.', warn: 'No picture? Switch off, reseat the memory and the graphics card, then check the CPU power cable.' }
];

// Practice: [question, part, explanation]
export const quiz = [
  ['Which part forgets everything when the power goes off?', 'ram', 'RAM stores bits as charges that leak away. That is why you save your work.'],
  ['Where does Windows live when the PC is off?', 'ssd', 'Flash memory keeps its data without power.'],
  ['The date and time reset every morning. Which part holds the small battery?', 'board', 'A CR2032 on the motherboard keeps the clock running.'],
  ['Where do you plug in the monitor?', 'gpu', 'If there is a graphics card, use its ports. The ones on the motherboard may stay dark.'],
  ['You hear clicking and files open very slowly. Which part is failing?', 'hdd', 'It is the only storage with moving parts. Copy your data off first.'],
  ['Which part should you never open, even unplugged?', 'psu', 'Its capacitors can hold a dangerous charge.'],
  ['The PC is fine at idle and shuts down during heavy work. What do you check first?', 'cooler', 'Overheating is the usual cause: dust, a dead fan or old paste.'],
  ['Which part has thousands of small cores?', 'gpu', 'Many simple cores suit pixels, video and AI.'],
  ['Which part runs Windows’ instructions one after another, very fast?', 'cpu', 'A few powerful cores at about 5 GHz.'],
  ['Too many browser tabs make the PC crawl. Which part do you upgrade?', 'ram', 'When RAM is full, Windows moves data to the much slower SSD.'],
  ['Which part turns wall power into 12 volts?', 'psu', 'Every other part depends on its output being steady.'],
  ['Which part decides which processor will fit?', 'board', 'The socket on the motherboard has to match the CPU.'],
  ['Every part in the case runs warm. What do you clean first?', 'fans', 'Clogged filters and case fans starve the whole PC of fresh air.'],
  ['Which part needs thermal paste on its lid?', 'cpu', 'The paste fills the gaps between the CPU lid and the cooler.'],
  ['Lights are on but there is no start, and the CPU plug is empty. What is missing?', 'cables', 'The 8-pin CPU cable is separate from the 24-pin one.'],
  ['Which part is best for a cheap 12 TB backup?', 'hdd', 'Slow, but a lot of space for the money.']
];
