/**
 * Express 5 middleware: yêu cầu header `Authorization: Bearer <Firebase ID token>`.
 * - Thiếu / sai định dạng / hết hạn / bị thu hồi -> HTTP 401 (không lộ chi tiết lỗi ra ngoài).
 * - Hợp lệ -> req.user = { uid, name, picture, email }.
 *
 * `auth` được truyền vào (factory) để test có thể thay bằng bản giả.
 */
export function verifyFirebaseToken(auth) {
  return async function (req, res, next) {
    const header = req.get('authorization') || '';
    const match = header.match(/^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/);
    if (!match) {
      return res.status(401).set('WWW-Authenticate', 'Bearer').json({ error: 'UNAUTHENTICATED', message: 'Thiếu Bearer token' });
    }
    try {
      const decoded = await auth.verifyIdToken(match[1], true /* checkRevoked */);
      req.user = {
        uid: decoded.uid,
        name: decoded.name || decoded.email?.split('@')[0] || 'Ẩn danh',
        picture: decoded.picture || '',
        email: decoded.email
      };
      next();
    } catch {
      return res.status(401).set('WWW-Authenticate', 'Bearer error="invalid_token"').json({ error: 'INVALID_TOKEN', message: 'Token không hợp lệ hoặc đã hết hạn' });
    }
  };
}
