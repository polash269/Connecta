import 'package:material_ui/material_ui.dart';
import 'login_screen.dart';
import 'register_screen.dart';
import '../../shared/widgets/connecta_brand_mark.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  static const brand = Color(0xFF16A6A1);

  @override
  Widget build(BuildContext context) {
    final dark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Column(
            children: [
              const SizedBox(height: 18),
              const Align(alignment: Alignment.centerLeft, child: ConnectaBrandMark(size: 42, showWordmark: true)),
              const SizedBox(height: 22),
              ClipRRect(
                borderRadius: BorderRadius.circular(26),
                child: Image.asset(
                  'assets/images/welcome_hero.jpg',
                  height: 270,
                  width: double.infinity,
                  fit: BoxFit.cover,
                ),
              ),
              const SizedBox(height: 32),
              const Text('Welcome to CONNECTA',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 27, fontWeight: FontWeight.w800)),
              const SizedBox(height: 14),
              Text(
                'Connect with people, share moments, and stay close to everyone who matters.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 15, height: 1.6,
                  color: dark ? Colors.white70 : Colors.black54),
              ),
              const Spacer(),
              SizedBox(
                width: double.infinity,
                height: 55,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: brand,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
                  onPressed: () => Navigator.push(context,
                    MaterialPageRoute(builder: (_) => const RegisterScreen())),
                  child: const Text('Get Started',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                ),
              ),
              const SizedBox(height: 13),
              SizedBox(
                width: double.infinity,
                height: 55,
                child: OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: brand,
                    side: const BorderSide(color: brand),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16))),
                  onPressed: () => Navigator.push(context,
                    MaterialPageRoute(builder: (_) => const LoginScreen())),
                  child: const Text('Log In',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                ),
              ),
              const SizedBox(height: 24),
              Text('Connect. Communicate. Collaborate.',
                style: TextStyle(fontSize: 12,
                  color: dark ? Colors.white54 : Colors.black45)),
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
    );
  }
}



