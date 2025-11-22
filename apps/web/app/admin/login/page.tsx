'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/contexts/admin-auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, Shield, Lock, AlertTriangle, CheckCircle } from 'lucide-react';

interface SecurityFeatures {
  passwordStrength: number;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumbers: boolean;
  hasSpecialChars: boolean;
  minLength: boolean;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAdminAuth();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutTime, setLockoutTime] = useState<Date | null>(null);
  const [securityFeatures, setSecurityFeatures] = useState<SecurityFeatures>({
    passwordStrength: 0,
    hasUppercase: false,
    hasLowercase: false,
    hasNumbers: false,
    hasSpecialChars: false,
    minLength: false,
  });

  // Rate limiting - disabled in development mode
  const isDevelopment = process.env.NODE_ENV === 'development';
  const MAX_ATTEMPTS = isDevelopment ? 999 : 5; // No limit in dev mode
  const LOCKOUT_DURATION = isDevelopment ? 0 : 15 * 60 * 1000; // No lockout in dev mode

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push('/admin');
    }
  }, [isAuthenticated, router]);

  // Check for lockout
  useEffect(() => {
    const storedAttempts = localStorage.getItem('adminLoginAttempts');
    const storedLockout = localStorage.getItem('adminLockoutTime');
    
    if (storedAttempts) {
      setLoginAttempts(parseInt(storedAttempts));
    }
    
    if (storedLockout) {
      const lockoutTime = new Date(storedLockout);
      if (lockoutTime > new Date()) {
        setIsLocked(true);
        setLockoutTime(lockoutTime);
      } else {
        localStorage.removeItem('adminLockoutTime');
        localStorage.removeItem('adminLoginAttempts');
      }
    }
  }, []);

  // Update lockout timer
  useEffect(() => {
    if (!isLocked || !lockoutTime) return;

    const timer = setInterval(() => {
      if (new Date() >= lockoutTime) {
        setIsLocked(false);
        setLockoutTime(null);
        setLoginAttempts(0);
        localStorage.removeItem('adminLockoutTime');
        localStorage.removeItem('adminLoginAttempts');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isLocked, lockoutTime]);

  // Analyze password security
  useEffect(() => {
    const password = formData.password;
    const features: SecurityFeatures = {
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumbers: /\d/.test(password),
      hasSpecialChars: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      minLength: password.length >= 8,
      passwordStrength: 0,
    };

    // Calculate strength
    let strength = 0;
    if (features.minLength) strength += 20;
    if (features.hasUppercase) strength += 20;
    if (features.hasLowercase) strength += 20;
    if (features.hasNumbers) strength += 20;
    if (features.hasSpecialChars) strength += 20;
    
    features.passwordStrength = strength;
    setSecurityFeatures(features);
  }, [formData.password]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLocked) {
      setError('Account temporarily locked due to multiple failed attempts.');
      return;
    }

    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const result = await login(formData);
      
      if (result.success) {
        // Reset attempts on successful login
        localStorage.removeItem('adminLoginAttempts');
        localStorage.removeItem('adminLockoutTime');
        router.push('/admin');
      } else {
        // Increment failed attempts
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        localStorage.setItem('adminLoginAttempts', newAttempts.toString());
        
        if (newAttempts >= MAX_ATTEMPTS) {
          const lockoutTime = new Date(Date.now() + LOCKOUT_DURATION);
          setIsLocked(true);
          setLockoutTime(lockoutTime);
          localStorage.setItem('adminLockoutTime', lockoutTime.toISOString());
          setError(`Account locked for 15 minutes due to ${MAX_ATTEMPTS} failed attempts.`);
        } else {
          setError(result.error || 'Invalid credentials. Please try again.');
        }
      }
    } catch (error) {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRemainingLockoutTime = () => {
    if (!lockoutTime) return '';
    const remaining = Math.ceil((lockoutTime.getTime() - Date.now()) / 1000);
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const resetLockout = () => {
    localStorage.removeItem('adminLoginAttempts');
    localStorage.removeItem('adminLockoutTime');
    setLoginAttempts(0);
    setIsLocked(false);
    setLockoutTime(null);
    setError('');
    console.log('✅ Login locks cleared for development mode!');
  };

  const getPasswordStrengthColor = () => {
    if (securityFeatures.passwordStrength >= 80) return 'bg-green-500';
    if (securityFeatures.passwordStrength >= 60) return 'bg-yellow-500';
    if (securityFeatures.passwordStrength >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getPasswordStrengthText = () => {
    if (securityFeatures.passwordStrength >= 80) return 'Very Strong';
    if (securityFeatures.passwordStrength >= 60) return 'Strong';
    if (securityFeatures.passwordStrength >= 40) return 'Medium';
    return 'Weak';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="space-y-1 text-center">
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-blue-600 rounded-full">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Super Admin Access
          </CardTitle>
          <CardDescription className="text-gray-600">
            Secure login to Bazario administration panel
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Security Warning */}
          <Alert className="border-orange-200 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800 text-sm">
              This is a restricted area. All access attempts are logged and monitored.
            </AlertDescription>
          </Alert>

          {/* Rate Limiting Info */}
          {loginAttempts > 0 && !isLocked && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800 text-sm">
                {loginAttempts}/{MAX_ATTEMPTS} failed attempts. Account will be locked after {MAX_ATTEMPTS} failures.
              </AlertDescription>
            </Alert>
          )}

          {/* Lockout Warning */}
          {isLocked && (
            <div className="space-y-3">
              <Alert className="border-red-200 bg-red-50">
                <Lock className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800 text-sm">
                  Account locked. Try again in {getRemainingLockoutTime()}
                </AlertDescription>
              </Alert>
              
              {/* Development Reset Button */}
              {isDevelopment && (
                <button
                  type="button"
                  onClick={resetLockout}
                  className="w-full text-sm px-3 py-2 bg-yellow-100 text-yellow-800 border border-yellow-300 rounded-md hover:bg-yellow-200 transition-colors"
                >
                  🔓 Reset Lockout (Development Mode)
                </button>
              )}
            </div>
          )}

          {/* Error Display */}
          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 text-sm">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="admin@bazario.com"
                required
                disabled={isLocked || isSubmitting}
                className="w-full"
                autoComplete="email"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your secure password"
                  required
                  disabled={isLocked || isSubmitting}
                  className="w-full pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                  disabled={isLocked || isSubmitting}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getPasswordStrengthColor()}`}
                        style={{ width: `${securityFeatures.passwordStrength}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-600 min-w-[70px]">
                      {getPasswordStrengthText()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div className={`flex items-center space-x-1 ${securityFeatures.minLength ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>8+ characters</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${securityFeatures.hasUppercase ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>Uppercase</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${securityFeatures.hasLowercase ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>Lowercase</span>
                    </div>
                    <div className={`flex items-center space-x-1 ${securityFeatures.hasNumbers ? 'text-green-600' : 'text-gray-400'}`}>
                      <CheckCircle className="h-3 w-3" />
                      <span>Numbers</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Remember Me */}
            <div className="flex items-center space-x-2">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                disabled={isLocked || isSubmitting}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <Label htmlFor="rememberMe" className="text-sm text-gray-600">
                Keep me signed in for 7 days
              </Label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLocked || isSubmitting || !formData.email || !formData.password}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              {isSubmitting ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign In Securely'
              )}
            </Button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-start space-x-2">
              <Shield className="h-4 w-4 text-gray-500 mt-0.5" />
              <div className="text-xs text-gray-600 space-y-1">
                <p>🔒 Your session is encrypted and secure</p>
                <p>🕐 Auto-logout after 15 minutes of inactivity</p>
                <p>📝 All admin actions are logged for security</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
