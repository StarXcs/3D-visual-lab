// All OSI and TCP/IP facts live here, so every view tells the same story.
// color is the block, deep is the panel behind white text.
export const groups = [
  { id: 'link', name: 'Link', osi: [1, 2], color: '#7d4f30', deep: '#6b4227',
    lead: 'OSI layers 1 and 2 in one block.',
    job: 'Everything needed to reach the next device on the same network: the frame, the MAC addresses and the hardware. Many courses call it Network Access.',
    unit: 'Frame, then bits', address: 'MAC address', speaks: 'Ethernet, Wi-Fi, ARP' },
  { id: 'internet', name: 'Internet', osi: [3], color: '#1d62d8', deep: '#1a55bb',
    lead: 'The same job as OSI layer 3, under another name.',
    job: 'Puts IP addresses on the data and routes it from one network to the next until it arrives.',
    unit: 'Packet', address: 'IP address', speaks: 'IP, ICMP, IPsec' },
  { id: 'transport', name: 'Transport', osi: [4], color: '#128447', deep: '#0f713c',
    lead: 'The same job and the same name as OSI layer 4.',
    job: 'Delivers to the right program using ports. TCP checks that everything arrived. UDP skips the check to be faster.',
    unit: 'Segment (TCP) or datagram (UDP)', address: 'Port number', speaks: 'TCP, UDP' },
  { id: 'app', name: 'Application', osi: [5, 6, 7], color: '#dc5a0b', deep: '#a8420a',
    lead: 'OSI layers 5, 6 and 7 in one block.',
    job: 'TCP/IP leaves sessions, formats and encryption to the app itself, so it needs only one layer for all three.',
    unit: 'Data', address: 'Names such as example.com', speaks: 'HTTP, DNS, SMTP, SSH, TLS' }
];

export const layers = [
  { n: 1, name: 'Physical', lead: 'Turns bits into signals.',
    job: 'Sends each 1 and 0 as voltage on copper, light in fiber or radio in the air. It has no idea what the bits mean.',
    picture: 'The road the delivery van drives on', unit: 'Bits', address: 'None', speaks: 'Copper, fiber and radio standards', gear: 'Cables, hubs, repeaters',
    attack: 'Cable tapping, radio jamming', defend: 'Locked rooms and unused ports switched off' },
  { n: 2, name: 'Data Link', lead: 'Moves frames to the next device.',
    job: 'Works only inside the local network. It uses MAC addresses to find the next stop and a checksum to spot damage.',
    picture: 'The local driver who only knows the next stop', unit: 'Frame', address: 'MAC address', speaks: 'Ethernet, Wi-Fi, VLAN tags', gear: 'Switches, access points, network cards',
    attack: 'ARP spoofing, MAC flooding', defend: '802.1X, port security, ARP inspection' },
  { n: 3, name: 'Network', lead: 'Finds a path between networks.',
    job: 'Puts source and destination IP addresses on the data. Routers read them to choose each hop.',
    picture: 'The street address on the envelope', unit: 'Packet', address: 'IP address', speaks: 'IP, ICMP, IPsec', gear: 'Routers, layer 3 switches',
    attack: 'IP spoofing, route hijacking', defend: 'Segmentation, access lists, IPsec' },
  { n: 4, name: 'Transport', lead: 'Gets data to the right program, in order.',
    job: 'Cuts data into segments and labels them with ports. TCP numbers them and resends what is lost. UDP just sends.',
    picture: 'The apartment number, plus a delivery receipt', unit: 'Segment (TCP) or datagram (UDP)', address: 'Port number', speaks: 'TCP, UDP', gear: 'Port-based firewalls, load balancers',
    attack: 'SYN floods, port scans', defend: 'Stateful firewalls, SYN cookies' },
  { n: 5, name: 'Session', lead: 'Opens, keeps and closes the conversation.',
    job: 'Keeps one exchange separate from another and picks up again after a break.',
    picture: 'The phone call: hello, talk, goodbye', unit: 'Data', address: 'Session ID', speaks: 'RPC, NetBIOS', gear: 'Handled in software',
    attack: 'Session hijacking', defend: 'Timeouts and signing in again' },
  { n: 6, name: 'Presentation', lead: 'Makes data readable, small and private.',
    job: 'Translates formats, compresses and encrypts, so both ends understand the same bytes.',
    picture: 'Translating the letter and sealing it', unit: 'Data', address: 'None', speaks: 'TLS, UTF-8, JPEG', gear: 'Handled in software',
    attack: 'TLS downgrade, fake certificates', defend: 'TLS 1.2 or newer, certificate checks' },
  { n: 7, name: 'Application', lead: 'Where your apps meet the network.',
    job: 'The language an app speaks to ask for something, such as a web page or an email. It is the protocol, not the app itself.',
    picture: 'The letter you wrote', unit: 'Data', address: 'Names such as example.com', speaks: 'HTTP, DNS, SMTP, SSH', gear: 'Proxies, web application firewalls',
    attack: 'SQL injection, DNS tricks', defend: 'WAF, input checks, DNS filtering' }
];
export const groupOf = n => groups.find(g => g.osi.includes(n));

const hook = s => s.split(' ').map(w => `<b>${w[0]}</b>${w.slice(1)}`).join(' ');
export const hooks = {
  osi: ['OSI, layer 1 up to 7', hook('Please Do Not Throw Sausage Pizza Away')],
  tcp: ['TCP/IP, bottom to top', hook('Let It Travel Already')]
};

// Practice questions: [thing, OSI layer, why]
export const things = [
  ['MAC address', 2, 'It finds the next device on the local network.'], ['IP address', 3, 'It identifies the source and destination across networks.'],
  ['Port 443', 4, 'Ports pick the program on a machine.'], ['Router', 3, 'It reads IP addresses to choose the next hop.'],
  ['Switch', 2, 'It forwards frames by MAC address.'], ['Fiber cable', 1, 'It only carries light. It understands nothing.'],
  ['HTTP', 7, 'It is the language browsers use to ask for pages.'], ['DNS lookup', 7, 'It is a service that apps ask for names.'],
  ['TCP handshake', 4, 'TCP sets up the connection between two ports.'], ['UDP', 4, 'It is the no-receipt option at Transport.'],
  ['Encrypting data', 6, 'OSI puts encryption and formats in Presentation.'], ['UTF-8 text encoding', 6, 'It decides how bytes become characters.'],
  ['Keeping a conversation open', 5, 'Opening, holding and closing is what Session does.'], ['Ping (ICMP)', 3, 'ICMP rides directly on IP and has no ports.'],
  ['VLAN tag', 2, 'It is added to the Ethernet frame.'], ['Wi-Fi radio signal', 1, 'The radio wave itself is Physical.'],
  ['SYN flood', 4, 'It abuses the TCP handshake.'], ['SQL injection', 7, 'It attacks the app through its own input.'],
  ['ARP spoofing', 2, 'It fakes the link between an IP and a MAC on the local network.'], ['Unplugged cable', 1, 'No signal, no network. Check this first.']
];
