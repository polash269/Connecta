import 'package:material_ui/material_ui.dart';
import '../../shared/widgets/connecta_brand_mark.dart';

const _brand = Color(0xFF16A6A1);
const _ink = Color(0xFF17212B);
const _muted = Color(0xFF718096);

class _Contact {
  final String id, name, handle, avatar, lastMessage, time, about;
  final bool online;
  final int unread;
  const _Contact(this.id, this.name, this.handle, this.avatar, this.lastMessage,
      this.time, this.about, {this.online = false, this.unread = 0});
}

const _contacts = <_Contact>[
  _Contact('maya', 'Maya Lin', 'maya.lin', 'assets/images/avatar_maya.jpg',
      'That sounds great! See you soon.', '9:42 AM', 'Designer • Coffee lover', online: true, unread: 2),
  _Contact('liam', 'Liam Carter', 'liam.carter', 'assets/images/avatar_liam.jpg',
      'Sent you the project files.', 'Yesterday', 'Product designer', online: true),
  _Contact('priya', 'Priya Sharma', 'priya.sharma', 'assets/images/avatar_priya.jpg',
      'Thank you so much 😊', 'Mon', 'Travel • Photography'),
];

class HomeScreen extends StatefulWidget {
  final String currentUserName;
  final String connectaId;
  final String about;
  const HomeScreen({super.key, this.currentUserName = 'Alex Morgan',
    this.connectaId = 'alex.morgan', this.about = 'Available on CONNECTA'});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _tab = 0;
  @override
  Widget build(BuildContext context) {
    final titles = ['Chats', 'Updates', 'Calls', 'Settings'];
    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: false,
        title: _tab == 0 ? const ConnectaBrandMark(size: 34, showWordmark: true)
            : Text(titles[_tab], style: const TextStyle(fontWeight: FontWeight.w800)),
        actions: [
          if (_tab == 0) ...[
            IconButton(tooltip: 'Find people', onPressed: () => Navigator.push(context,
              MaterialPageRoute(builder: (_) => const _DiscoveryScreen())),
              icon: const Icon(Icons.person_search_outlined)),
            IconButton(tooltip: 'New chat', onPressed: () => Navigator.push(context,
              MaterialPageRoute(builder: (_) => const _DiscoveryScreen())),
              icon: const Icon(Icons.add_comment_outlined)),
          ],
          if (_tab == 1) IconButton(tooltip: 'Add status', onPressed: _composeStatus,
            icon: const Icon(Icons.add_circle_outline)),
          if (_tab == 2) IconButton(tooltip: 'New call', onPressed: () => _showNewCall(context),
            icon: const Icon(Icons.add_ic_call_outlined)),
          const SizedBox(width: 4),
        ],
      ),
      body: IndexedStack(index: _tab, children: [
        _ChatsTab(onOpenContact: (c) => Navigator.push(context,
          MaterialPageRoute(builder: (_) => _ChatScreen(contact: c)))),
        _UpdatesTab(onCompose: _composeStatus),
        _CallsTab(onNewCall: () => _showNewCall(context)),
        _SettingsTab(name: widget.currentUserName, handle: widget.connectaId,
          about: widget.about),
      ]),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        backgroundColor: Colors.white,
        indicatorColor: const Color(0xFFE6F6F5),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.chat_bubble_outline), selectedIcon: Icon(Icons.chat_bubble), label: 'Chats'),
          NavigationDestination(icon: Icon(Icons.circle_outlined), selectedIcon: Icon(Icons.circle), label: 'Updates'),
          NavigationDestination(icon: Icon(Icons.call_outlined), selectedIcon: Icon(Icons.call), label: 'Calls'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), selectedIcon: Icon(Icons.settings), label: 'Settings'),
        ],
      ),
    );
  }

  void _composeStatus() {
    final controller = TextEditingController();
    showModalBottomSheet(context: context, isScrollControlled: true,
      backgroundColor: Colors.white, builder: (ctx) => Padding(
        padding: EdgeInsets.fromLTRB(22, 22, 22, MediaQuery.of(ctx).viewInsets.bottom + 24),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Create a text update', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
            const SizedBox(height: 16),
            TextField(controller: controller, maxLength: 240, maxLines: 4,
              decoration: const InputDecoration(hintText: 'What is on your mind?', border: OutlineInputBorder())),
            const SizedBox(height: 12),
            SizedBox(width: double.infinity, child: FilledButton(
              onPressed: () { if (controller.text.trim().isEmpty) return;
                Navigator.pop(ctx); ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Status preview created locally. Cloud publishing needs Firebase.'))); },
              child: const Text('Post update'))),
          ],
        ),
      ));
  }

  void _showNewCall(BuildContext context) {
    showModalBottomSheet(context: context, backgroundColor: Colors.white,
      builder: (ctx) => SafeArea(child: Padding(padding: const EdgeInsets.all(20),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start,
          children: [const Text('Start a call', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
            const SizedBox(height: 12), ..._contacts.map((c) => ListTile(
              contentPadding: EdgeInsets.zero, leading: _Avatar(contact: c, radius: 23),
              title: Text(c.name), subtitle: Text('@${c.handle}'),
              trailing: Wrap(children: [
                IconButton(onPressed: () { Navigator.pop(ctx); _callNotice(c, 'Audio'); }, icon: const Icon(Icons.call_outlined, color: _brand)),
                IconButton(onPressed: () { Navigator.pop(ctx); _callNotice(c, 'Video'); }, icon: const Icon(Icons.videocam_outlined, color: _brand)),
              ]))),
          ],
        ))));
  }

  void _callNotice(_Contact c, String kind) => ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text('$kind call preview for ${c.name}. Real calls need WebRTC + signaling server.')));
}

class _ChatsTab extends StatelessWidget {
  final ValueChanged<_Contact> onOpenContact;
  const _ChatsTab({required this.onOpenContact});
  @override
  Widget build(BuildContext context) => Column(children: [
    Padding(padding: const EdgeInsets.fromLTRB(16, 8, 16, 10), child: TextField(
      decoration: InputDecoration(hintText: 'Search conversations', prefixIcon: const Icon(Icons.search),
        filled: true, fillColor: const Color(0xFFF4F7F8), contentPadding: EdgeInsets.zero,
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(15), borderSide: BorderSide.none)),
    )),
    Expanded(child: ListView(children: [
      Padding(padding: const EdgeInsets.fromLTRB(18, 10, 18, 10), child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
          const Text('RECENT CONVERSATIONS', style: TextStyle(fontSize: 11, letterSpacing: 1.1,
            fontWeight: FontWeight.w800, color: _muted)),
          Text('${_contacts.length} contacts', style: const TextStyle(color: _muted, fontSize: 12)),
        ])),
      ..._contacts.map((c) => InkWell(onTap: () => onOpenContact(c), child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 11), child: Row(children: [
          _Avatar(contact: c, radius: 27), const SizedBox(width: 13),
          Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(c.name, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
            const SizedBox(height: 5), Text(c.lastMessage, maxLines: 1, overflow: TextOverflow.ellipsis,
              style: const TextStyle(color: _muted, fontSize: 13)),
          ])),
          const SizedBox(width: 8), Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
            Text(c.time, style: TextStyle(fontSize: 11, color: c.unread > 0 ? _brand : _muted)),
            const SizedBox(height: 7), if (c.unread > 0) Container(width: 20, height: 20,
              alignment: Alignment.center, decoration: const BoxDecoration(color: _brand, shape: BoxShape.circle),
              child: Text('${c.unread}', style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold))),
          ]),
        ])))),
    ])),
  ]);
}

class _ChatScreen extends StatefulWidget {
  final _Contact contact;
  const _ChatScreen({required this.contact});
  @override
  State<_ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<_ChatScreen> {
  final _input = TextEditingController();
  final List<Map<String, dynamic>> _messages = [
    {'mine': false, 'text': 'Hey! How is your day going?', 'time': '9:30 AM'},
    {'mine': true, 'text': 'Pretty good! Just working on CONNECTA.', 'time': '9:34 AM'},
    {'mine': false, 'text': 'That sounds great! See you soon.', 'time': '9:42 AM'},
  ];
  @override
  void dispose() { _input.dispose(); super.dispose(); }
  void _send() {
    final text = _input.text.trim(); if (text.isEmpty) return;
    setState(() { _messages.add({'mine': true, 'text': text, 'time': TimeOfDay.now().format(context)}); _input.clear(); });
  }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(leadingWidth: 42, titleSpacing: 0,
      title: Row(children: [_Avatar(contact: widget.contact, radius: 19), const SizedBox(width: 10),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(widget.contact.name, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
          Text(widget.contact.online ? 'Online' : 'Last seen recently', style: const TextStyle(fontSize: 11, color: _muted)),
        ]))]),
      actions: [IconButton(onPressed: () => _callInfo('Audio'), icon: const Icon(Icons.call_outlined)),
        IconButton(onPressed: () => _callInfo('Video'), icon: const Icon(Icons.videocam_outlined)),
        PopupMenuButton<String>(onSelected: (v) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('$v will be available with account services.'))),
          itemBuilder: (_) => const [PopupMenuItem(value: 'Contact info', child: Text('Contact info')),
            PopupMenuItem(value: 'Block contact', child: Text('Block contact'))])],
    ),
    body: Column(children: [
      Container(width: double.infinity, padding: const EdgeInsets.symmetric(vertical: 8), color: const Color(0xFFE6F6F5),
        child: const Text('Messages are not end-to-end encrypted in this preview.', textAlign: TextAlign.center,
          style: TextStyle(fontSize: 11, color: Color(0xFF0E7471)))),
      Expanded(child: ListView.builder(padding: const EdgeInsets.all(16), itemCount: _messages.length,
        itemBuilder: (context, i) { final m = _messages[i]; final mine = m['mine'] as bool;
          return Align(alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
            child: Container(constraints: const BoxConstraints(maxWidth: 290), margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.fromLTRB(14, 10, 12, 7),
              decoration: BoxDecoration(color: mine ? const Color(0xFFE2F5F3) : Colors.white,
                borderRadius: BorderRadius.only(topLeft: const Radius.circular(17), topRight: const Radius.circular(17),
                  bottomLeft: Radius.circular(mine ? 17 : 4), bottomRight: Radius.circular(mine ? 4 : 17)),
                border: Border.all(color: const Color(0xFFE8EEF0))),
              child: Column(crossAxisAlignment: CrossAxisAlignment.end, children: [
                Align(alignment: Alignment.centerLeft, child: Text(m['text'] as String, style: const TextStyle(fontSize: 14, height: 1.35))),
                const SizedBox(height: 4), Row(mainAxisSize: MainAxisSize.min, children: [
                  Text(m['time'] as String, style: const TextStyle(fontSize: 10, color: _muted)),
                  if (mine) const Padding(padding: EdgeInsets.only(left: 4), child: Icon(Icons.done_all, size: 14, color: _brand)),
                ]),
              ])));
        })),
      SafeArea(top: false, child: Padding(padding: const EdgeInsets.fromLTRB(10, 7, 10, 8), child: Row(children: [
        IconButton(onPressed: () => _attachmentInfo('Attachment'), icon: const Icon(Icons.add_circle_outline, color: _brand)),
        Expanded(child: TextField(controller: _input, minLines: 1, maxLines: 4, textCapitalization: TextCapitalization.sentences,
          onSubmitted: (_) => _send(), decoration: InputDecoration(hintText: 'Message', filled: true,
            fillColor: const Color(0xFFF3F6F7), contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 11),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(24), borderSide: BorderSide.none)))),
        const SizedBox(width: 7), CircleAvatar(backgroundColor: _brand, child: IconButton(onPressed: _send,
          icon: const Icon(Icons.send_rounded, color: Colors.white, size: 19))),
      ]))),
    ]),
  );
  void _callInfo(String kind) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('$kind call requires WebRTC setup.')));
  void _attachmentInfo(String type) => ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Photo, video, document and voice uploads will be enabled with Firebase Storage.')));
}

class _UpdatesTab extends StatelessWidget {
  final VoidCallback onCompose;
  const _UpdatesTab({required this.onCompose});
  @override
  Widget build(BuildContext context) => ListView(padding: const EdgeInsets.all(18), children: [
    const Text('Share a moment', style: TextStyle(fontSize: 21, fontWeight: FontWeight.w800)),
    const SizedBox(height: 5), const Text('Updates disappear after 24 hours.', style: TextStyle(color: _muted)),
    const SizedBox(height: 20),
    Row(children: [
      GestureDetector(onTap: onCompose, child: Column(children: [
        Container(width: 62, height: 62, decoration: BoxDecoration(color: const Color(0xFFE6F6F5),
          borderRadius: BorderRadius.circular(22)), child: const Icon(Icons.add, color: _brand, size: 30)),
        const SizedBox(height: 7), const Text('Your update', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
      ])),
      const SizedBox(width: 18),
      _StoryAvatar(name: 'Maya', asset: 'assets/images/avatar_maya.jpg'),
      const SizedBox(width: 18), _StoryAvatar(name: 'Liam', asset: 'assets/images/avatar_liam.jpg'),
      const SizedBox(width: 18), _StoryAvatar(name: 'Priya', asset: 'assets/images/avatar_priya.jpg'),
    ]),
    const SizedBox(height: 28), const Text('RECENT UPDATES', style: TextStyle(fontSize: 11, letterSpacing: 1.1,
      fontWeight: FontWeight.w800, color: _muted)), const SizedBox(height: 13),
    _StatusCard(name: 'Maya Lin', time: '12 minutes ago', asset: 'assets/images/status_cafe.jpg', caption: 'Slow mornings and good coffee ☕'),
    const SizedBox(height: 13), _StatusCard(name: 'Liam Carter', time: '1 hour ago', asset: 'assets/images/status_mountain.jpg', caption: 'A little escape into the mountains.'),
  ]);
}

class _CallsTab extends StatelessWidget {
  final VoidCallback onNewCall;
  const _CallsTab({required this.onNewCall});
  @override
  Widget build(BuildContext context) => ListView(padding: const EdgeInsets.all(18), children: [
    Container(padding: const EdgeInsets.all(18), decoration: BoxDecoration(color: const Color(0xFFE6F6F5),
      borderRadius: BorderRadius.circular(18)), child: Row(children: [
      const Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Stay connected', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 17, color: _ink)),
        SizedBox(height: 5), Text('Start a private audio or video call.', style: TextStyle(fontSize: 12, color: _muted)),
      ])), IconButton(onPressed: onNewCall, icon: const Icon(Icons.add_ic_call, color: _brand, size: 28)),
    ])),
    const SizedBox(height: 25), const Text('RECENT', style: TextStyle(fontSize: 11, letterSpacing: 1.1,
      fontWeight: FontWeight.w800, color: _muted)), const SizedBox(height: 10),
    ..._contacts.map((c) => ListTile(contentPadding: const EdgeInsets.symmetric(vertical: 4),
      leading: _Avatar(contact: c, radius: 24), title: Text(c.name, style: const TextStyle(fontWeight: FontWeight.w700)),
      subtitle: const Text('Recent call • Demo history'), trailing: IconButton(
        onPressed: onNewCall, icon: const Icon(Icons.call_outlined, color: _brand)))),
  ]);
}

class _SettingsTab extends StatelessWidget {
  final String name, handle, about;
  const _SettingsTab({required this.name, required this.handle, required this.about});
  @override
  Widget build(BuildContext context) => ListView(padding: const EdgeInsets.all(18), children: [
    Container(padding: const EdgeInsets.all(18), decoration: BoxDecoration(color: Colors.white,
      borderRadius: BorderRadius.circular(18), border: Border.all(color: const Color(0xFFE8EEF0))),
      child: Row(children: [const CircleAvatar(radius: 29, backgroundColor: Color(0xFFE6F6F5),
        child: Icon(Icons.person, color: _brand, size: 30)), const SizedBox(width: 14),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(name, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
          Text('@$handle', style: const TextStyle(color: _brand, fontSize: 12, fontWeight: FontWeight.w600)),
          Text(about, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: _muted, fontSize: 12)),
        ])), const Icon(Icons.qr_code_2, color: _muted, size: 26),
      ])),
    const SizedBox(height: 22),
    _SettingsRow(icon: Icons.person_outline, title: 'Account', subtitle: 'Profile and account information', onTap: () => _info(context, 'Account')),
    _SettingsRow(icon: Icons.lock_outline, title: 'Privacy', subtitle: 'Last seen, profile photo and read receipts', onTap: () => _info(context, 'Privacy')),
    _SettingsRow(icon: Icons.notifications_none, title: 'Notifications', subtitle: 'Message and call alerts', onTap: () => _info(context, 'Notifications')),
    _SettingsRow(icon: Icons.palette_outlined, title: 'Appearance', subtitle: 'White theme with CONNECTA teal', onTap: () => _info(context, 'Appearance')),
    _SettingsRow(icon: Icons.help_outline, title: 'Help & About', subtitle: 'CONNECTA • Version 1.0.0', onTap: () => _info(context, 'Help & About')),
    const SizedBox(height: 18), OutlinedButton.icon(onPressed: () => showDialog(context: context,
      builder: (ctx) => AlertDialog(title: const Text('Sign out?'), content: const Text('This demo session will end.'),
        actions: [TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          FilledButton(onPressed: () { Navigator.pop(ctx); Navigator.of(context).pushNamedAndRemoveUntil('/', (r) => false); },
            child: const Text('Sign out'))])), icon: const Icon(Icons.logout), label: const Text('Log out'),
      style: OutlinedButton.styleFrom(foregroundColor: const Color(0xFFB54747), padding: const EdgeInsets.all(14))),
    const SizedBox(height: 16), const Center(child: Text('Connect. Communicate. Collaborate.', style: TextStyle(color: _muted, fontSize: 11))),
  ]);
  void _info(BuildContext context, String title) => showDialog(context: context,
    builder: (ctx) => AlertDialog(title: Text(title), content: const Text('This section is a UI preview. Account services and preferences will be connected to the secure backend in the next phase.'),
      actions: [TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Close'))]));
}

class _DiscoveryScreen extends StatefulWidget {
  const _DiscoveryScreen();
  @override
  State<_DiscoveryScreen> createState() => _DiscoveryScreenState();
}
class _DiscoveryScreenState extends State<_DiscoveryScreen> {
  final _search = TextEditingController();
  String _query = '';
  @override
  void dispose() { _search.dispose(); super.dispose(); }
  @override
  Widget build(BuildContext context) {
    final results = _contacts.where((c) => c.name.toLowerCase().contains(_query.toLowerCase()) || c.handle.contains(_query.toLowerCase())).toList();
    return Scaffold(appBar: AppBar(title: const Text('Find people')),
      body: Column(children: [Padding(padding: const EdgeInsets.all(16), child: TextField(controller: _search,
        onChanged: (v) => setState(() => _query = v), decoration: InputDecoration(hintText: 'Search by CONNECTA ID or name',
          prefixIcon: const Icon(Icons.search), border: OutlineInputBorder(borderRadius: BorderRadius.circular(15))))),
        Expanded(child: ListView(children: [if (_query.isEmpty) const Padding(padding: EdgeInsets.all(18),
          child: Text('Find people by their unique CONNECTA ID.', style: TextStyle(color: _muted))),
          ...results.map((c) => ListTile(leading: _Avatar(contact: c, radius: 23), title: Text(c.name),
            subtitle: Text('@${c.handle}'), trailing: FilledButton.tonal(onPressed: () => ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Connection request to ${c.name} saved in this preview.'))), child: const Text('Connect')))),
          if (_query.isNotEmpty && results.isEmpty) const Padding(padding: EdgeInsets.all(24), child: Center(child: Text('No matching CONNECTA ID found.'))),
        ])),
      ]));
  }
}

class _Avatar extends StatelessWidget {
  final _Contact contact; final double radius;
  const _Avatar({required this.contact, required this.radius});
  @override
  Widget build(BuildContext context) => Stack(clipBehavior: Clip.none, children: [
    CircleAvatar(radius: radius, backgroundColor: const Color(0xFFE6F6F5),
      backgroundImage: AssetImage(contact.avatar)),
    if (contact.online) Positioned(right: 0, bottom: 0, child: Container(width: 12, height: 12,
      decoration: BoxDecoration(color: const Color(0xFF22C55E), shape: BoxShape.circle,
        border: Border.all(color: Colors.white, width: 2)))),
  ]);
}

class _StoryAvatar extends StatelessWidget {
  final String name, asset;
  const _StoryAvatar({required this.name, required this.asset});
  @override
  Widget build(BuildContext context) => Column(children: [
    Container(padding: const EdgeInsets.all(2.5), decoration: BoxDecoration(shape: BoxShape.circle,
      border: Border.all(color: _brand, width: 2)), child: CircleAvatar(radius: 28, backgroundImage: AssetImage(asset))),
    const SizedBox(height: 7), Text(name, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
  ]);
}

class _StatusCard extends StatelessWidget {
  final String name, time, asset, caption;
  const _StatusCard({required this.name, required this.time, required this.asset, required this.caption});
  @override
  Widget build(BuildContext context) => ClipRRect(borderRadius: BorderRadius.circular(17), child: Stack(
    alignment: Alignment.bottomLeft, children: [
      Image.asset(asset, width: double.infinity, height: 190, fit: BoxFit.cover),
      Container(height: 190, decoration: const BoxDecoration(gradient: LinearGradient(begin: Alignment.topCenter,
        end: Alignment.bottomCenter, colors: [Colors.transparent, Color(0xCC000000)]))),
      Padding(padding: const EdgeInsets.all(15), child: Column(mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(name, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
          Text(time, style: const TextStyle(color: Colors.white70, fontSize: 11)),
          const SizedBox(height: 8), Text(caption, style: const TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w600)),
        ])),
    ]));
}

class _SettingsRow extends StatelessWidget {
  final IconData icon; final String title, subtitle; final VoidCallback onTap;
  const _SettingsRow({required this.icon, required this.title, required this.subtitle, required this.onTap});
  @override
  Widget build(BuildContext context) => ListTile(onTap: onTap, contentPadding: const EdgeInsets.symmetric(vertical: 3),
    leading: Container(width: 42, height: 42, decoration: BoxDecoration(color: const Color(0xFFE6F6F5),
      borderRadius: BorderRadius.circular(13)), child: Icon(icon, color: _brand)),
    title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
    subtitle: Text(subtitle, style: const TextStyle(color: _muted, fontSize: 11)),
    trailing: const Icon(Icons.chevron_right, color: _muted));
}