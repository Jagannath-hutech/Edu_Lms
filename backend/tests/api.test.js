const request = require('supertest');
const app = require('../app');
const db = require('../config/db');

describe('HLMS API End-to-End Tests', () => {
    let adminToken;
    let departmentId;
    let teacherId;
    let courseId;

    // Setup: Run migrations and seeds before tests to ensure clean state
    beforeAll(async () => {
        // We assume the DB is running and accessible as per .env
        // For a real CI/CD, we would use a separate test DB.
        // Here we just rollback and re-migrate to be safe/clean
        try {
            await db.migrate.rollback();
            await db.migrate.latest();
            await db.seed.run();
        } catch (err) {
            console.error("Test Setup Error (Ensure PostgreSQL is running):", err);
        }
    });

    afterAll(async () => {
        await db.destroy(); // Close DB connection
    });

    // 1. Authentication Test
    describe('Authentication', () => {
        it('should login as admin and return a token', async () => {
            const res = await request(app)
                .post('/auth/login')
                .send({
                    email: 'admin@college.com',
                    password: 'password123'
                });

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('token');
            adminToken = res.body.token; // Save token for future requests
        });

        it('should fail login with wrong password', async () => {
            const res = await request(app)
                .post('/auth/login')
                .send({
                    email: 'admin@college.com',
                    password: 'wrongpassword'
                });

            expect(res.statusCode).toEqual(401);
        });
    });

    // 2. Department Test
    describe('Department Management', () => {
        it('should create a new department', async () => {
            const res = await request(app)
                .post('/college/departments')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ name: 'Civil Engineering' });

            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('id');
            departmentId = res.body.id;
        });

        it('should list departments', async () => {
            const res = await request(app)
                .get('/college/departments')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toEqual(200);
            expect(Array.isArray(res.body)).toBeTruthy();
            // Expect at least seed depts (CSE, ECE, MECH) + Civil
            expect(res.body.length).toBeGreaterThanOrEqual(4);
        });
    });

    // 3. Teacher Management
    describe('Teacher Management', () => {
        it('should create a new teacher', async () => {
            const res = await request(app)
                .post('/college/teachers')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Sarah Civil',
                    email: 'sarah@college.com',
                    department_id: departmentId,
                    qualification: 'M.Tech Civil'
                });

            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('id');
            teacherId = res.body.id;
        });
    });

    // 4. Course Management & Assignment
    describe('Course Management', () => {
        it('should create a new course in Civil', async () => {
            const res = await request(app)
                .post('/college/courses')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Building Materials',
                    department_id: departmentId
                });

            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('id');
            courseId = res.body.id;
        });

        it('should assign valid teacher to course', async () => {
            const res = await request(app)
                .post(`/college/courses/${courseId}/assign-teacher`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ teacher_id: teacherId });

            expect(res.statusCode).toEqual(200);
            expect(res.body.message).toMatch(/assigned successfully/);
        });

        it('should fail to assign teacher from different department', async () => {
            // Create a course in CSE (dept id 1 from seeds)
            const resCourse = await request(app)
                .post('/college/courses')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ name: 'CSE Helper', department_id: 1 });

            const cseCourseId = resCourse.body.id;

            // Try assigning Sarah (Civil) to CSE course
            const res = await request(app)
                .post(`/college/courses/${cseCourseId}/assign-teacher`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ teacher_id: teacherId });

            expect(res.statusCode).toEqual(400);
            expect(res.body.error).toMatch(/department/);
        });
    });

    // 5. Dashboard Stats
    describe('Dashboard', () => {
        it('should return stats summary', async () => {
            const res = await request(app)
                .get('/college/dashboard/stats')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('summary');
            expect(res.body.summary).toHaveProperty('teachers');
        });
    });
});
