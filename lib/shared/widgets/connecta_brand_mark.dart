import 'package:material_ui/material_ui.dart';

/// The official CONNECTA geometric mark: two interlocking C-arcs.
class ConnectaBrandMark extends StatelessWidget {
  final double size;
  final bool showWordmark;
  const ConnectaBrandMark({super.key, this.size = 64, this.showWordmark = false});

  @override
  Widget build(BuildContext context) {
    final dark = Theme.of(context).brightness == Brightness.dark;
    final mark = SizedBox(
      width: size,
      height: size,
      child: CustomPaint(painter: _ConnectaMarkPainter()),
    );
    if (!showWordmark) return mark;
    return Row(mainAxisSize: MainAxisSize.min, children: [
      mark,
      const SizedBox(width: 10),
      Text('CONNECTA', style: TextStyle(
        fontSize: size * 0.34,
        fontWeight: FontWeight.w800,
        letterSpacing: -0.7,
        color: dark ? const Color(0xFFF8FAFC) : const Color(0xFF111827),
      )),
    ]);
  }
}

class _ConnectaMarkPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / 64;
    canvas.save();
    canvas.scale(scale);
    final bg = Paint()..color = const Color(0xFF16A6A1);
    canvas.drawRRect(RRect.fromRectAndRadius(
      const Rect.fromLTWH(0, 0, 64, 64), const Radius.circular(18)), bg);
    final border = Paint()
      ..color = const Color(0x29FFFFFF)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    canvas.drawRRect(RRect.fromRectAndRadius(
      const Rect.fromLTWH(1, 1, 62, 62), const Radius.circular(17)), border);
    final left = Path()
      ..moveTo(36, 20.5)
      ..cubicTo(32.7, 17.7, 28.4, 16.5, 23.9, 17.4)
      ..cubicTo(17.4, 18.7, 12.6, 24.4, 12.6, 31.3)
      ..cubicTo(12.6, 39.2, 19, 45.6, 26.9, 45.6)
      ..cubicTo(30.4, 45.6, 33.6, 44.3, 36.1, 42.2);
    final right = Path()
      ..moveTo(28, 43.5)
      ..cubicTo(31.3, 46.3, 35.6, 47.5, 40.1, 46.6)
      ..cubicTo(46.6, 45.3, 51.4, 39.6, 51.4, 32.7)
      ..cubicTo(51.4, 24.8, 45, 18.4, 37.1, 18.4)
      ..cubicTo(33.6, 18.4, 30.4, 19.7, 27.9, 21.8);
    final white = Paint()
      ..color = const Color(0xFFFFFFFF)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.8
      ..strokeCap = StrokeCap.round;
    final mint = Paint()
      ..color = const Color(0xFFCCFBF1)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.8
      ..strokeCap = StrokeCap.round;
    canvas.drawPath(left, white);
    canvas.drawPath(right, mint);
    canvas.drawCircle(const Offset(32, 32), 4.2, Paint()..color = Colors.white);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
