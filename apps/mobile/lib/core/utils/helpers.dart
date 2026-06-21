extension StringExtension on String {
  bool get isValidEmail => RegExp(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$').hasMatch(this);

  bool get isValidPhone => RegExp(r'^\+?[\d\s-]{7,15}$').hasMatch(this);
}

extension DateTimeExtension on DateTime {
  String get formattedDate {
    return '${year.toString().padLeft(4, '0')}-${month.toString().padLeft(2, '0')}-${day.toString().padLeft(2, '0')}';
  }
}
