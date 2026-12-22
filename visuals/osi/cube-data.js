// What is printed on the cube. For each OSI layer: four sides, three blocks a side.
// Each block: [word, short caption (about 18 letters), explanation].
export const sides = [
  { id: 'basics', name: 'Basics', ask: 'What is it called, how is it addressed and which device works there?' },
  { id: 'protocols', name: 'Protocols', ask: 'Which languages are spoken at each layer?' },
  { id: 'attacks', name: 'Attacks', ask: 'What goes wrong at each layer when someone is hostile?' },
  { id: 'defenses', name: 'Defenses', ask: 'What stops those attacks?' }
];
export const blocks = {
  7: [
    [['Data', 'Unit name', 'At this layer the unit is simply called data, or a message.'], ['Hostname', 'Address used', 'People and apps use names such as example.com. DNS turns them into IP addresses.'], ['Proxy', 'Typical gear', 'Proxies and web application firewalls read the request itself, not just its ports.']],
    [['HTTP', 'Web pages', 'Asks for pages and sends forms. HTTPS is HTTP inside TLS, on port 443.'], ['DNS', 'Names to IPs', 'Looks up the IP address behind a name, usually on port 53.'], ['SMTP', 'Sends email', 'Moves mail between servers on port 25. Mail apps submit on port 587.']],
    [['SQL injection', 'Text runs as code', 'Hostile text typed into a form gets run by the database.'], ['Phishing', 'Tricks the person', 'A fake message or page gets someone to hand over a password. It travels by email and web, but the target is a person.'], ['DNS tunnel', 'Data in lookups', 'Malware hides stolen data inside DNS queries, because most networks let DNS out.']],
    [['WAF', 'Filters requests', 'Blocks requests that look like attacks before they reach the app.'], ['Input checks', 'Trust no input', 'Validation and parameterized queries stop typed text from becoming commands.'], ['DNS filter', 'Blocks bad names', 'Refuses to look up known malicious domains and logs who asked.']]
  ],
  6: [
    [['Data', 'Unit name', 'Still called data. Only its form changes here.'], ['No address', 'Nothing to find', 'This layer changes how data looks, not where it goes.'], ['Software', 'No box for this', 'Libraries in the app or operating system do the work.']],
    [['TLS', 'Encrypts', 'Encrypts data and proves who the server is. In practice it sits between TCP and the app. OSI courses file it here.'], ['UTF-8', 'Text to bytes', 'Turns characters into bytes, so text looks the same on both ends.'], ['JPEG', 'Images to bytes', 'A shared format, so any device can open the picture.']],
    [['TLS downgrade', 'Forces old crypto', 'An attacker pushes both sides to an old version with known holes.'], ['Fake cert', 'Poses as a site', 'A certificate that should not be trusted lets an attacker pose as a real site.'], ['Bad files', 'Breaks the reader', 'A crafted file breaks the code that decodes it.']],
    [['TLS 1.3', 'Old versions off', 'Allow TLS 1.2 and 1.3 and switch the older versions off.'], ['Cert checks', 'Verify the chain', 'Reject expired, mismatched or untrusted certificates instead of clicking through.'], ['Patching', 'Update libraries', 'Keep image, document and crypto libraries current.']]
  ],
  5: [
    [['Data', 'Unit name', 'Still called data. Nothing new is wrapped around it.'], ['Session ID', 'Names the talk', 'A token or ID ties each message to the right conversation.'], ['Software', 'No box for this', 'The operating system and the app manage sessions themselves.']],
    [['RPC', 'Calls another PC', 'Lets a program run a procedure on another machine as if it were local. Windows relies on it.'], ['NetBIOS', 'Old Windows talk', 'An older Windows service for names and sessions. Turn it off where nothing needs it.'], ['SOCKS', 'Relays traffic', 'Passes a connection along through a proxy server.']],
    [['Hijacking', 'Steals a login', 'A stolen session token lets an attacker in without the password or MFA.'], ['Replay', 'Sends it again', 'Captured messages are sent again to repeat an action.'], ['Fixation', 'Plants an ID', 'The victim signs in with a session ID the attacker already knows.']],
    [['Timeouts', 'Ends idle talks', 'Short lifetimes limit how long a stolen token works.'], ['New ID', 'At every sign-in', 'A fresh session ID after sign-in makes a planted one useless.'], ['SMB signing', 'Proves the sender', 'Signs each message, so a relayed or altered session is refused.']]
  ],
  4: [
    [['Segment', 'Unit name', 'TCP calls its unit a segment. UDP calls it a datagram.'], ['Port', 'Address used', 'A number from 0 to 65535 that points to one program, such as 443 for HTTPS.'], ['Firewall', 'Typical gear', 'Stateful firewalls and load balancers decide by port and connection.']],
    [['TCP', 'Checks delivery', 'Opens with a three-way handshake, numbers every byte and resends what is lost.'], ['UDP', 'Fast, no receipt', 'Sends without a handshake or resends. Good for calls, games and DNS.'], ['QUIC', 'Fast and private', 'Runs on top of UDP with encryption built in. HTTP/3 uses it.']],
    [['SYN flood', 'Half-open pile-up', 'Handshakes are started and never finished until the server runs out of room.'], ['Port scan', 'Tries every door', 'Tries many ports to see which services answer.'], ['UDP flood', 'Drowns the link', 'Buries a target in UDP traffic, often bounced off other servers to make it bigger.']],
    [['Stateful rules', 'Track connections', 'The firewall allows replies to connections it approved and drops the rest.'], ['SYN cookies', 'Save the memory', 'The server stores nothing until the handshake is complete.'], ['Close ports', 'Fewer doors', 'Shut down services nobody uses, so scans find nothing.']]
  ],
  3: [
    [['Packet', 'Unit name', 'A segment with an IP header on it.'], ['IP address', 'Address used', 'The destination IP leads all the way to the final machine. NAT may rewrite addresses at the edge.'], ['Router', 'Typical gear', 'Reads the destination IP and picks the next hop.']],
    [['IP', 'Addresses packets', 'IPv4 addresses have 32 bits. IPv6 addresses have 128.'], ['ICMP', 'Status messages', 'Carries errors and ping replies. It has no ports.'], ['IPsec', 'Encrypts packets', 'Protects traffic at the IP level. Site-to-site VPNs often use it.']],
    [['IP spoofing', 'Fakes the sender', 'Packets claim to come from an address the attacker does not own.'], ['Route hijack', 'Steals the path', 'False BGP routes pull traffic through the wrong network.'], ['ICMP tunnel', 'Data in pings', 'Malware hides traffic inside ping packets.']],
    [['Access lists', 'Allow or deny', 'Rules by source and destination IP decide what may cross.'], ['Segments', 'Smaller networks', 'Network segmentation keeps one infected machine from reaching everything.'], ['Anti-spoof', 'Drops fakes', 'Drops packets whose source address could not come from that direction.']]
  ],
  2: [
    [['Frame', 'Unit name', 'A packet with a MAC header in front and a checksum behind.'], ['MAC address', 'Address used', 'A 48-bit hardware address. It only matters on the local network.'], ['Switch', 'Typical gear', 'Learns which MAC is on which port and forwards frames there.']],
    [['Ethernet', 'Wired frames', 'The frame format on almost every cabled network.'], ['Wi-Fi', 'Wireless frames', 'Frames over radio, protected with WPA2 or WPA3.'], ['VLAN', 'Splits a switch', 'A tag in the frame keeps groups of devices apart on the same switch.']],
    [['ARP spoofing', 'Poses as a router', 'False ARP replies send local traffic through the attacker.'], ['MAC flooding', 'Fills the table', 'Fake MACs overflow the switch table, so it sends frames out of every port.'], ['Rogue AP', 'Fake Wi-Fi', 'A look-alike access point catches the devices that join it.']],
    [['802.1X', 'Sign in per port', 'A device must prove who it is before the port or Wi-Fi lets it on.'], ['Port security', 'Limits MACs', 'Caps how many MAC addresses one switch port accepts.'], ['ARP inspect', 'Checks replies', 'The switch drops ARP replies that do not match known addresses.']]
  ],
  1: [
    [['Bits', 'Unit name', 'Just 1s and 0s, with no idea what they mean.'], ['No address', 'Just a path', 'A signal goes wherever the cable or radio wave goes.'], ['Cable', 'Typical gear', 'Cables, fiber, antennas, hubs and repeaters.']],
    [['Copper', 'Voltage', 'Twisted pairs carry electrical signals, up to about 100 meters for Ethernet.'], ['Fiber', 'Light', 'Light pulses in glass. Long distances and no electrical interference.'], ['Radio', 'Waves', 'Wi-Fi, Bluetooth and cellular share the air, so walls and other devices matter.']],
    [['Wire tap', 'Listens in', 'Someone clips onto a cable or plugs into a spare jack.'], ['Jamming', 'Noise on the air', 'Radio noise drowns out Wi-Fi, so nothing gets through.'], ['Cut cable', 'No signal', 'Damage or sabotage takes the link down. Always check here first.']],
    [['Locked rooms', 'Keep people out', 'Racks and cabling closets stay locked and logged.'], ['Jacks off', 'Unused means off', 'Switch off wall ports that nobody uses.'], ['Backup link', 'A second path', 'A second cable on another route keeps things running.']]
  ]
};
