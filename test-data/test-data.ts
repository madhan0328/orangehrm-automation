// test-data/test-data.ts
// Centralized test data management

export const CREDENTIALS = {
  valid: {
    username: 'Admin',
    password: 'admin123',
  },
  invalid: {
    username: 'wrongUser',
    password: 'wrongPass',
  },
  emptyUsername: {
    username: '',
    password: 'admin123',
  },
  emptyPassword: {
    username: 'Admin',
    password: '',
  },
};

// Generate unique employee data to avoid conflicts between test runs
export function generateEmployeeData() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 9000) + 1000;

  return {
    firstName: `John${random}`,
    middleName: 'Michael',
    lastName: `Doe${random}`,
    employeeId: `EMP${timestamp.toString().slice(-6)}`,
    username: `jdoe${random}`,
    password: 'Admin@12345',
    // Personal details
    driverLicenseNumber: `DL${random}`,
    nationality: 'American',
    maritalStatus: 'Single',
    gender: 'Male',
    dateOfBirth: '1990-05-15',
    // Job details
    jobTitle: 'Software Engineer',
    department: 'Engineering',
    // Contact details
    street1: '123 Main Street',
    city: 'New York',
    state: 'NY',
    zipCode: '10001',
    country: 'United States',
    mobilePhone: '5551234567',
    workEmail: `jdoe${random}@company.com`,
  };
}

export const MESSAGES = {
  loginError: 'Invalid credentials',
  requiredField: 'Required',
  saveSuccess: 'Successfully Saved',
  updateSuccess: 'Successfully Updated',
  deleteSuccess: 'Successfully Deleted',
  employeeCreated: 'Successfully Saved',
};

export const URLS = {
  login: '/web/index.php/auth/login',
  dashboard: '/web/index.php/dashboard/index',
  pim: '/web/index.php/pim/viewEmployeeList',
  addEmployee: '/web/index.php/pim/addEmployee',
};
