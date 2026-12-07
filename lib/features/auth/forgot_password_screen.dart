import 'package:material_ui/material_ui.dart';
import '../../shared/widgets/connecta_brand_mark.dart';

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  final formKey = GlobalKey<FormState>();
  final emailController = TextEditingController();

  static const brand = Color(0xFF16A6A1);

  @override
  void dispose() {
    emailController.dispose();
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
              const SizedBox(height: 35),
              const ConnectaBrandMark(size: 40, showWordmark: true),
              const SizedBox(height: 26),
              const Icon(Icons.lock_reset, size: 64, color: brand),
              const SizedBox(height: 24),
              const Text('Forgot Password?',
                style: TextStyle(fontSize: 29, fontWeight: FontWeight.bold)),
              const SizedBox(height: 12),
              const Text('Enter your registered email address. We will send password reset instructions.',
                style: TextStyle(fontSize: 15, height: 1.5)),
              const SizedBox(height: 30),
              const Text('Email Address'),
              const SizedBox(height: 8),
              TextFormField(
                controller: emailController,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  hintText: 'Enter your email',
                  prefixIcon: Icon(Icons.email_outlined),
                  border: OutlineInputBorder()),
                validator: (v) => v == null ||
                  !RegExp(r'^[^@]+@[^@]+\.[^@]+$').hasMatch(v.trim())
                    ? 'Enter a valid email address' : null,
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
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text(
                          'Password reset UI verified. Firebase is not connected yet.')),
                      );
                    }
                  },
                  child: const Text('Send Reset Instructions'),
                ),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
