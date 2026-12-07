import 'package:material_ui/material_ui.dart';
import '../auth/welcome_screen.dart';
import '../../shared/widgets/connecta_brand_mark.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  static const brand = Color(0xFF16A6A1);

  @override
  void initState() {
    super.initState();
    Future.delayed(const Duration(milliseconds: 650), () {
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => const WelcomeScreen()),
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final dark = Theme.of(context).brightness == Brightness.dark;
    return Scaffold(
      backgroundColor: dark ? const Color(0xFF111827) : Colors.white,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const ConnectaBrandMark(size: 104),
            const SizedBox(height: 25),
            const Text('CONNECTA', style: TextStyle(
              fontSize: 32, fontWeight: FontWeight.w800, letterSpacing: 3)),
            const SizedBox(height: 10),
            Text('Connect. Communicate. Collaborate.',
              style: TextStyle(color: dark ? Colors.white70 : Colors.black54)),
            const SizedBox(height: 45),
            const SizedBox(width: 25, height: 25,
              child: CircularProgressIndicator(strokeWidth: 2.5, color: brand)),
          ],
        ),
      ),
    );
  }
}

