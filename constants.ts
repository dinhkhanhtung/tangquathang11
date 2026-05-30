// Helper an toàn để lấy biến môi trường mà không gây lỗi reference
const getEnv = (key: string, fallback: string): string => {
  try {
    // @ts-ignore
    return process.env[key] || fallback;
  } catch (e) {
    return fallback;
  }
};

export const NOTION_TOKEN = getEnv('NOTION_TOKEN', 'ntn_m49768200396GKLVTKDjCeutz7I3V2dlwjuFhmuqzGgbUi');
export const NOTION_DATABASE_ID = getEnv('NOTION_DATABASE_ID', '140128a43f4781059050f548dd7e2621');

export const MAX_REGISTRATIONS = 30; // Limit where the form effectively stops
export const FAKE_CURRENT_REGISTRATIONS = 4; // Visual "Already Registered" count
export const TOTAL_GIVEAWAY_SLOTS = 5; // Total gifts available
export const ADMIN_ZALO_PHONE = getEnv('ADMIN_ZALO_PHONE', '0982581222'); // Số điện thoại Zalo nhận thông tin đăng ký