import 'package:material_ui/material_ui.dart';
import '../../shared/widgets/connecta_brand_mark.dart';
import 'profile_setup_screen.dart';

class VerificationScreen extends StatelessWidget {
  final String email;
  final String fullName;

  const VerificationScreen({
    super.key,
    required this.email,
    required this.fullName,
  });

  static const brand = Color(0xFF16A6A1);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const ConnectaBrandMark(size: 40, showWordmark: true),
              const SizedBox(height: 28),
              const Spacer(),
              const Icon(Icons.mark_email_read_outlined, size: 90, color: brand),
              const SizedBox(height: 28),
              const Text('Verify Your Email',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold)),
              const SizedBox(height: 14),
              const Text('We need to verify your email address before you continue.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 15, height: 1.5)),
              const SizedBox(height: 12),
              Text(email, textAlign: TextAlign.center,
                style: const TextStyle(color: brand, fontWeight: FontWeight.bold)),
              const SizedBox(height: 20),
              const Text('Email verification will become active after Firebase is connected.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12, color: Colors.grey)),
              const Spacer(),
              SizedBox(
                width: double.infinity,
                height: 54,
                child: FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: brand,
                    foregroundColor: Colors.white),
                  onPressed: () => Navigator.push(context, MaterialPageRoute(
                    builder: (_) => ProfileSetupScreen(fullName: fullName))),
                  child: const Text('Continue to Profile Setup'),
                ),
              ),
              const SizedBox(height: 12),
              TextButton(
                onPressed: () => ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text(
                    'Verification email sending will be enabled with Firebase.'))),
                child: const Text('Resend Verification Email',
                  style: TextStyle(color: brand)),
              ),
              const SizedBox(height: 20),
            ],
          ),
        ),
      ),
    );
  }
}
