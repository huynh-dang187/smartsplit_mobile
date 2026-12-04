export const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "SmartSplit API — AI Group Expense & Receipt Splitter",
    version: "1.0.0",
    description:
      "RESTful API documentation for SmartSplit Backend (Express + TypeScript + MongoDB + Gemini Vision AI). Click **Authorize** and paste your JWT `accessToken` to test protected endpoints directly.",
  },
  servers: [
    {
      url: "https://smartsplit-api-173236138687.asia-southeast1.run.app",
      description: "Production Server (Google Cloud Run — Singapore)",
    },
    {
      url: "http://localhost:3000",
      description: "Local Development Server",
    },
  ],
  tags: [
    { name: "System", description: "Server health & status" },
    { name: "Auth & Users", description: "Authentication & VietQR bank profile" },
    { name: "Groups", description: "Expense group & member management" },
    { name: "Receipts & Expenses", description: "Gemini Vision OCR, Pro-rata splitting & debt settlement" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      BankInfo: {
        type: "object",
        properties: {
          bankBin: { type: "string", example: "970436" },
          bankShortName: { type: "string", example: "Vietcombank" },
          accountNo: { type: "string", example: "1012345678" },
          accountName: { type: "string", example: "HUYNH DANG" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Mô tả chi tiết nguyên nhân lỗi" },
          errorCode: { type: "string", example: "VALIDATION_ERROR" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Health check endpoint",
        responses: {
          200: { description: "SmartSplit API is running" },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth & Users"],
        summary: "Đăng ký tài khoản mới (kèm thông tin ngân hàng VietQR)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string", example: "Huỳnh Đăng" },
                  email: { type: "string", format: "email", example: "dang@gmail.com" },
                  password: { type: "string", minLength: 6, example: "Password123!" },
                  bankInfo: { $ref: "#/components/schemas/BankInfo" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Đăng ký thành công, trả về JWT accessToken và thông tin user" },
          400: { description: "Email đã tồn tại hoặc lỗi validation" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth & Users"],
        summary: "Đăng nhập lấy JWT accessToken",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email", example: "dang@gmail.com" },
                  password: { type: "string", example: "Password123!" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Đăng nhập thành công" },
          401: { description: "Email hoặc mật khẩu không chính xác" },
        },
      },
    },
    "/api/users/profile": {
      put: {
        tags: ["Auth & Users"],
        summary: "Cập nhật hồ sơ & tài khoản ngân hàng nhận tiền VietQR",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Huỳnh Nguyễn Đăng" },
                  avatarUrl: { type: "string", example: "https://i.pravatar.cc/300?img=12" },
                  bankInfo: { $ref: "#/components/schemas/BankInfo" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Cập nhật hồ sơ thành công" },
          401: { description: "Thiếu hoặc sai JWT Token" },
        },
      },
    },
    "/api/groups": {
      post: {
        tags: ["Groups"],
        summary: "Tạo nhóm chia chi tiêu mới",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", example: "Chuyến đi Đà Lạt 3N2Đ" },
                  description: { type: "string", example: "Nhóm chia tiền khách sạn và ăn uống" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Tạo nhóm thành công" },
        },
      },
      get: {
        tags: ["Groups"],
        summary: "Lấy danh sách các nhóm của người dùng hiện tại",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Danh sách nhóm kèm số dư ròng myNetBalance" },
        },
      },
    },
    "/api/groups/{groupId}": {
      get: {
        tags: ["Groups"],
        summary: "Xem chi tiết nhóm, lịch sử hóa đơn và danh sách cấn trừ nợ tối giản",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "groupId",
            in: "path",
            required: true,
            schema: { type: "string" },
            example: "672f22b1c810b2002f8b1001",
          },
        ],
        responses: {
          200: { description: "Chi tiết nhóm và simplifiedDebts kèm thông tin ngân hàng thụ hưởng" },
          404: { description: "Không tìm thấy nhóm" },
        },
      },
    },
    "/api/groups/{groupId}/members": {
      post: {
        tags: ["Groups"],
        summary: "Thêm thành viên mới vào nhóm bằng Email",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "groupId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email"],
                properties: {
                  email: { type: "string", format: "email", example: "binh@gmail.com" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Thêm thành viên thành công" },
          404: { description: "Không tìm thấy user có email này" },
        },
      },
    },
    "/api/receipts/scan": {
      post: {
        tags: ["Receipts & Expenses"],
        summary: "Quét ảnh hóa đơn bằng Gemini Vision AI (xử lý trực tiếp trên RAM)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["receipt"],
                properties: {
                  receipt: {
                    type: "string",
                    format: "binary",
                    description: "Ảnh hóa đơn (.jpg, .png, .webp, .heic — tối đa 5MB)",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "JSON danh sách món ăn, VAT, phụ phí, giảm giá và cờ isDiscrepancy" },
          400: { description: "File không hợp lệ hoặc vượt quá 5MB" },
        },
      },
    },
    "/api/groups/{groupId}/expenses": {
      post: {
        tags: ["Receipts & Expenses"],
        summary: "Lưu hóa đơn & chạy thuật toán chia tiền Pro-rata + rút gọn nợ",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "groupId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title", "paidBy", "items", "totalAmount"],
                properties: {
                  title: { type: "string", example: "Ăn trưa Gogi House" },
                  paidBy: { type: "string", example: "672f10a8b432a1001e7a9123" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", example: "Combo Ba chỉ bò Mỹ" },
                        quantity: { type: "integer", example: 1 },
                        unitPrice: { type: "integer", example: 300000 },
                        totalPrice: { type: "integer", example: 300000 },
                        assignedTo: {
                          type: "array",
                          items: { type: "string" },
                          example: ["672f10a8b432a1001e7a9123", "672f10a8b432a1001e7a9456"],
                        },
                      },
                    },
                  },
                  extraCharges: {
                    type: "object",
                    properties: {
                      tax: { type: "integer", example: 36000 },
                      serviceCharge: { type: "integer", example: 0 },
                      discount: { type: "integer", example: 20000 },
                    },
                  },
                  totalAmount: { type: "integer", example: 376000 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Lưu hóa đơn, phân bổ Pro-rata và cập nhật simplifiedDebts" },
        },
      },
    },
    "/api/groups/{groupId}/settle": {
      post: {
        tags: ["Receipts & Expenses"],
        summary: "Xác nhận thanh toán trả nợ (sau khi quét VietQR) và cập nhật số dư",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "groupId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["fromUser", "toUser", "amount"],
                properties: {
                  fromUser: { type: "string", example: "672f10a8b432a1001e7a9456" },
                  toUser: { type: "string", example: "672f10a8b432a1001e7a9123" },
                  amount: { type: "integer", example: 219333 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Xác nhận trả nợ thành công và trả về updatedSimplifiedDebts" },
        },
      },
    },
  },
} as const;