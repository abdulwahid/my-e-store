#!/usr/bin/env ts-node

console.log('🔓 Resetting login locks for development...');

console.log('');
console.log('📋 To reset frontend rate limiting, run this in your browser console:');
console.log('');
console.log('// Open browser dev tools (F12) and paste this:');
console.log('localStorage.removeItem("adminLoginAttempts");');
console.log('localStorage.removeItem("adminLockoutTime");');
console.log('console.log("✅ Login locks cleared!");');
console.log('');

console.log('🔄 OR simply clear all localStorage:');
console.log('localStorage.clear();');
console.log('');

console.log('🌐 Then refresh the page: http://localhost:3000/admin/login');
console.log('');

console.log('🔐 Login Credentials:');
console.log('📧 Email: admin@bazario.com');
console.log('🔑 Password: SuperAdmin123!');
console.log('');

console.log('✅ Reset complete for development mode!');
