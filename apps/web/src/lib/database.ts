// TEMPORARY STUB - This should be replaced with HTTP API calls
// This file exists only to prevent import errors during development

export const getDataSource = async () => {
  throw new Error(
    'Direct database access from frontend is not allowed. ' +
    'Please use HTTP API calls to the backend instead.'
  );
};

export default {
  getRepository: () => {
    throw new Error(
      'Direct database access from frontend is not allowed. ' +
      'Please use HTTP API calls to the backend instead.'
    );
  }
};
