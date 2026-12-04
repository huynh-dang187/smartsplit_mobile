/// Cấu hình toàn cục cho ứng dụng SmartSplit.
abstract class AppConfig {
  static const String appName = 'SmartSplit';

  /// Base URL kết nối đến Express Backend API trên Google Cloud Run (Singapore).
  static const String baseUrl =
      'https://smartsplit-api-173236138687.asia-southeast1.run.app/api';

  /// Thời gian chờ kết nối mạng (30 giây - hỗ trợ Cold Start của Cloud Run)
  static const Duration connectTimeout = Duration(seconds: 30);

  /// Thời gian chờ nhận phản hồi mạng (45 giây - hỗ trợ AI Scanner xử lý ảnh)
  static const Duration receiveTimeout = Duration(seconds: 45);
}
