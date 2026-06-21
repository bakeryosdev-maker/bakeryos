class AppConstants {
  AppConstants._();

  static const String appName = 'BakeryOS';
  static const String supabaseUrl = String.fromEnvironment('SUPABASE_URL');
  static const String supabaseAnonKey = String.fromEnvironment('SUPABASE_ANON_KEY');
}
