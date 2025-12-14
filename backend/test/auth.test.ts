import { AuthService } from '../src/modules/auth/auth.service';
import { AppError } from '../src/common/middleware/error-handler';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  describe('generateAccessToken', () => {
    it('should generate a valid JWT token', () => {
      const mockUser: any = {
        id: '123',
        email: 'test@example.com',
        role: 'SUPER_ADMIN',
        assigned_branch_ids: [],
      };

      const token = authService.generateAccessToken(mockUser);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', () => {
      const mockUser: any = {
        id: '123',
        email: 'test@example.com',
        role: 'SUPER_ADMIN',
        assigned_branch_ids: [],
      };

      const token = authService.generateAccessToken(mockUser);
      const decoded = authService.verifyToken(token);

      expect(decoded.userId).toBe(mockUser.id);
      expect(decoded.email).toBe(mockUser.email);
      expect(decoded.role).toBe(mockUser.role);
    });

    it('should throw error for invalid token', () => {
      expect(() => {
        authService.verifyToken('invalid-token');
      }).toThrow(AppError);
    });
  });
});

