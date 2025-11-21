import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading, error } = useAuthStore();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});

  const validatePassword = (password: string) => {
    const errors: string[] = [];
    if (password.length < 8) errors.push('at least 8 characters');
    if (!/[A-Z]/.test(password)) errors.push('one uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('one lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('one number');
    if (!/[!@#$%^&*]/.test(password)) errors.push('one special character');
    return errors;
  };

  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.firstName.trim()) errors.firstName = 'First name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last name is required';

    if (!formData.email) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Invalid email address';

    if (!formData.phone) errors.phone = 'Phone number is required';
    else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\D/g, '')))
      errors.phone = 'Phone must be 10 digits';

    const pwdErrors = validatePassword(formData.password);
    if (pwdErrors.length > 0) errors.password = `Password must contain ${pwdErrors.join(', ')}`;

    if (formData.password !== formData.confirmPassword)
      errors.confirmPassword = 'Passwords do not match';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const { confirmPassword, ...data } = formData;
      await register(data);
      navigate('/');
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const checkStrength = () => {
    const pwd = formData.password;
    if (!pwd) return { label: 'none', width: '0%', color: 'bg-gray-300' };

    const errors = validatePassword(pwd);
    if (errors.length === 0) return { label: 'Strong', width: '100%', color: 'bg-green-500' };
    if (errors.length <= 2) return { label: 'Medium', width: '66%', color: 'bg-yellow-500' };
    return { label: 'Weak', width: '33%', color: 'bg-red-500' };
  };

  const strength = checkStrength();

  return (
<div className="min-h-screen flex flex-col justify-center bg-gradient-to-b from-orange-50 to-white py-12 sm:px-6 lg:px-8">

      {/* HEADER */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-bold text-gray-900">Create your account</h2>
        <p className="mt-2 text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-orange-600 font-medium hover:text-orange-500">
            Sign in
          </Link>
        </p>
      </div>

      {/* CARD */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white shadow-lg rounded-lg px-6 py-8">

          <form className="space-y-6" onSubmit={handleSubmit}>

            {/* ERROR BOX */}
            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* FIRST + LAST NAME */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className={`input-field ${validationErrors.firstName && 'input-error'}`}
                />
                {validationErrors.firstName && (
                  <p className="error-text">{validationErrors.firstName}</p>
                )}
              </div>

              <div>
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className={`input-field ${validationErrors.lastName && 'input-error'}`}
                />
                {validationErrors.lastName && (
                  <p className="error-text">{validationErrors.lastName}</p>
                )}
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input-field ${validationErrors.email && 'input-error'}`}
              />
              {validationErrors.email && (
                <p className="error-text">{validationErrors.email}</p>
              )}
            </div>

            {/* PHONE */}
            <div>
              <label className="form-label">Phone</label>
              <input
                type="tel"
                name="phone"
                placeholder="1234567890"
                value={formData.phone}
                onChange={handleChange}
                className={`input-field ${validationErrors.phone && 'input-error'}`}
              />
              {validationErrors.phone && (
                <p className="error-text">{validationErrors.phone}</p>
              )}
            </div>

            {/* PASSWORD */}
            <div>
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`input-field ${validationErrors.password && 'input-error'}`}
              />

              {formData.password && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Password strength:</span>
                    <span
                      className={`font-semibold ${
                        strength.label === 'Strong'
                          ? 'text-green-600'
                          : strength.label === 'Medium'
                          ? 'text-yellow-600'
                          : 'text-red-600'
                      }`}
                    >
                      {strength.label}
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 h-2 rounded-full">
                    <div
                      className={`${strength.color} h-2 rounded-full transition-all`}
                      style={{ width: strength.width }}
                    />
                  </div>
                </div>
              )}

              {validationErrors.password && (
                <p className="error-text">{validationErrors.password}</p>
              )}
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`input-field ${
                  validationErrors.confirmPassword && 'input-error'
                }`}
              />
              {validationErrors.confirmPassword && (
                <p className="error-text">{validationErrors.confirmPassword}</p>
              )}
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 px-4 bg-orange-600 text-white rounded-md shadow hover:bg-orange-700 font-medium transition disabled:opacity-50"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
