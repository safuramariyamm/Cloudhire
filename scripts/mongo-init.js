// MongoDB initialization script
// Runs when container is first created

db = db.getSiblingDB('cloudhire');

db.createCollection('users');
db.createCollection('candidates');
db.createCollection('employers');
db.createCollection('jobs');
db.createCollection('applications');
db.createCollection('notifications');

print('CloudHire database initialized successfully');
