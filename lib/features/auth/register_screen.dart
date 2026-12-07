import 'package:material_ui/material_ui.dart';
import '../../shared/widgets/connecta_brand_mark.dart';
import 'verification_screen.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final formKey = GlobalKey<FormState>();
  final nameController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  final confirmController = TextEditingController();
  bool obscure = true;

  static const brand = Color(0xFF16A6A1);

  @override
  void dispose() {
    nameController.dispose();
    emailController.dispose();
    passwordController.dispose();
    confirmController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: formKey,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const ConnectaBrandMark(size: 40, showWordmark: true),
              const SizedBox(height: 26),
              const Text('Create Account',
                style: TextStyle(fontSize: 30, fontWeight: FontWeight.bold)),
              const SizedBox(height: 10),
              const Text('Join CONNECTA and stay connected.'),
              const SizedBox(height: 30),
              const Text('Full Name'),
              const SizedBox(height: 8),
              TextFormField(
                controller: nameController,
                decoration: const InputDecoration(
                  hintText: 'Your name',
                  prefixIcon: Icon(Icons.person_outline),
                  border: OutlineInputBorder()),
                validator: (v) => v == null || v.trim().length < 2
                  ? 'Enter your full name' : null,
              ),
              const SizedBox(height: 18),
              const Text('Email Address'),
              const SizedBox(height: 8),
              TextFormField(
                controller: emailController,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  hintText: 'Your email',
                  prefixIcon: Icon(Icons.email_outlined),
                  border: OutlineInputBorder()),
                validator: (v) => v == null ||
                  !RegExp(r'^[^@]+@[^@]+\.[^@]+$').hasMatch(v.trim())
                    ? 'Enter a valid email' : null,
              ),
              const SizedBox(height: 18),
              const Text('Password'),
              const SizedBox(height: 8),
              TextFormField(
                controller: passwordController,
                obscureText: obscure,
                decoration: InputDecoration(
                  hintText: 'Create a password',
                  prefixIcon: const Icon(Icons.lock_outline),
                  border: const OutlineInputBorder(),
                  suffixIcon: IconButton(
                    onPressed: () => setState(() => obscure = !obscure),
                    icon: Icon(obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined)),
                ),
                validator: (v) => v == null || v.length < 8
                  ? 'Password must be at least 8 characters' : null,
              ),
              const SizedBox(height: 18),
              const Text('Confirm Password'),
              const SizedBox(height: 8),
              TextFormField(
                controller: confirmController,
                obscureText: true,
                decoration: const InputDecoration(
                  hintText: 'Confirm your password',
                  prefixIcon: Icon(Icons.lock_outline),
                  border: OutlineInputBorder()),
                validator: (v) => v != passwordController.text
                  ? 'Passwords do not match' : null,
              ),
              const SizedBox(height: 28),
              SizedBox(
                width: double.infinity,
                height: 54,
                child: FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: brand,
                    foregroundColor: Colors.white),
                  onPressed: () {
                    if (formKey.currentState!.validate()) {
                      Navigator.push(context, MaterialPageRoute(
                        builder: (_) => VerificationScreen(
                          email: emailController.text.trim(),
                          fullName: nameController.text.trim(),
                        )));
                    }
                  },
                  child: const Text('Create Account'),
                ),
              ),
              const SizedBox(height: 18),
              Center(child: TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Already have an account? Log In',
                  style: TextStyle(color: brand)),
              )),
            ]),
          ),
        ),
      ),
    );
  }
}
