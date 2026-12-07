import 'package:material_ui/material_ui.dart';
import '../../shared/widgets/connecta_brand_mark.dart';
import '../home/home_screen.dart';

class ProfileSetupScreen extends StatefulWidget {
  final String fullName;

  const ProfileSetupScreen({super.key, required this.fullName});

  @override
  State<ProfileSetupScreen> createState() => _ProfileSetupScreenState();
}

class _ProfileSetupScreenState extends State<ProfileSetupScreen> {
  final formKey = GlobalKey<FormState>();
  late final TextEditingController nameController;
  final idController = TextEditingController();
  final aboutController = TextEditingController();

  static const brand = Color(0xFF16A6A1);

  @override
  void initState() {
    super.initState();
    nameController = TextEditingController(text: widget.fullName);
    idController.text = widget.fullName
        .toLowerCase()
        .replaceAll(RegExp(r'[^a-z0-9 ]'), '')
        .trim()
        .replaceAll(RegExp(r'\s+'), '_');
  }

  @override
  void dispose() {
    nameController.dispose();
    idController.dispose();
    aboutController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Set Up Your Profile')),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: formKey,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const ConnectaBrandMark(size: 40, showWordmark: true),
              const SizedBox(height: 24),
              const Center(child: CircleAvatar(
                radius: 52,
                backgroundColor: Color(0xFFE6F6F5),
                child: Icon(Icons.person, size: 58, color: brand),
              )),
              const SizedBox(height: 10),
              Center(child: TextButton.icon(
                onPressed: () => ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text(
                    'Profile photo upload will be added in a later module.'))),
                icon: const Icon(Icons.camera_alt_outlined),
                label: const Text('Add Profile Photo'),
                style: TextButton.styleFrom(foregroundColor: brand),
              )),
              const SizedBox(height: 24),
              const Text('Full Name'),
              const SizedBox(height: 8),
              TextFormField(
                controller: nameController,
                decoration: const InputDecoration(
                  prefixIcon: Icon(Icons.person_outline),
                  border: OutlineInputBorder()),
                validator: (v) => v == null || v.trim().length < 2
                  ? 'Enter your full name' : null,
              ),
              const SizedBox(height: 20),
              const Text('Your CONNECTA ID'),
              const SizedBox(height: 8),
              TextFormField(
                controller: idController,
                decoration: const InputDecoration(
                  prefixIcon: Icon(Icons.alternate_email),
                  hintText: 'your_connecta_id',
                  border: OutlineInputBorder()),
                validator: (v) => v == null ||
                  !RegExp(r'^[a-zA-Z0-9_]{4,20}$').hasMatch(v)
                    ? 'Use 4–20 letters, numbers or underscores' : null,
              ),
              const SizedBox(height: 8),
              const Text('Your ID will help people find you.',
                style: TextStyle(fontSize: 12, color: Colors.grey)),
              const SizedBox(height: 20),
              const Text('About'),
              const SizedBox(height: 8),
              TextFormField(
                controller: aboutController,
                maxLines: 3,
                maxLength: 120,
                decoration: const InputDecoration(
                  hintText: 'Write something about yourself',
                  border: OutlineInputBorder()),
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                height: 54,
                child: FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: brand,
                    foregroundColor: Colors.white),
                  onPressed: () {
                    if (formKey.currentState!.validate()) {
                      Navigator.of(context).pushAndRemoveUntil(
                        MaterialPageRoute(builder: (_) => HomeScreen(
                          currentUserName: nameController.text.trim(),
                          connectaId: idController.text.trim(),
                          about: aboutController.text.trim().isEmpty ? 'Available on CONNECTA' : aboutController.text.trim(),
                        )),
                        (route) => false,
                      );
                    }
                  },
                  child: const Text('Complete Profile'),
                ),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
