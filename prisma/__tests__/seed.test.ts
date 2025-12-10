import { prismaMock } from './jest.setup'
import { main } from '../seed'
import * as argon2 from 'argon2'

jest.mock('argon2')

describe('seed.ts', () => {
    beforeEach(() => {
        // argon2.hash のモック
        (argon2.hash as jest.Mock).mockResolvedValue('hashed_password');
        
        // 必要なモックのセットアップ
        prismaMock.user.create.mockResolvedValue({
            id: 1,
            email: 'test@example.com',
            name: 'Test',
            password: 'hashed_password',
            role: 'USER',
            createdAt: new Date(),
            updatedAt: new Date(),
        } as any);
        
        prismaMock.profile.create.mockResolvedValue({
            id: 1,
            bio: 'Test bio',
            userId: 1,
        } as any);
        
        prismaMock.tag.create.mockResolvedValue({
            id: 1,
            name: 'Test Tag',
            createdAt: new Date(),
        } as any);
        
        prismaMock.post.create.mockResolvedValue({
            id: 1,
            title: 'Test Post',
            authorId: 1,
            createdAt: new Date(),
            updatedAt: new Date(),
        } as any);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // a. データ削除のテスト
    test('既存データを削除する', async () => {
        prismaMock.post.deleteMany.mockResolvedValue({ count: 5 });
        prismaMock.tag.deleteMany.mockResolvedValue({ count: 3 });
        prismaMock.profile.deleteMany.mockResolvedValue({ count: 2 });
        prismaMock.user.deleteMany.mockResolvedValue({ count: 3 });
        
        await main();
        
        expect(prismaMock.post.deleteMany).toHaveBeenCalledTimes(1);
        expect(prismaMock.tag.deleteMany).toHaveBeenCalledTimes(1);
        expect(prismaMock.profile.deleteMany).toHaveBeenCalledTimes(1);
        expect(prismaMock.user.deleteMany).toHaveBeenCalledTimes(1);
    });

    // b. ユーザー作成のテスト
    test('3人のユーザーを作成する', async () => {
        prismaMock.user.create
            .mockResolvedValueOnce({
                id: 1,
                email: 'alice@example.com',
                name: 'Alice',
                password: 'hashed_password',
                role: 'USER',
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any)
            .mockResolvedValueOnce({
                id: 2,
                email: 'bob@example.com',
                name: 'Bob',
                password: 'hashed_password',
                role: 'ADMIN',
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any)
            .mockResolvedValueOnce({
                id: 3,
                email: 'charlie@example.com',
                name: 'Charlie',
                password: 'hashed_password',
                role: 'USER',
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any);
        
        await main();
        
        expect(prismaMock.user.create).toHaveBeenCalledTimes(3);
        expect(argon2.hash).toHaveBeenCalledTimes(3);

        expect(prismaMock.user.create).toHaveBeenNthCalledWith(1, {
            data: {
                email: 'alice@example.com',
                name: 'Alice',
                password: 'hashed_password',
                role: 'USER',
            },
        });
        expect(prismaMock.user.create).toHaveBeenNthCalledWith(2, {
            data: {
                email: 'bob@example.com',
                name: 'Bob',
                password: 'hashed_password',
                role: 'ADMIN',
            },
        });
        expect(prismaMock.user.create).toHaveBeenNthCalledWith(3, {
            data: {
                email: 'charlie@example.com',
                name: 'Charlie',
                password: 'hashed_password',
                role: 'USER',
            },
        });
    });

    // c. プロフィール作成のテスト
    test('2つのプロフィールを作成する', async () => {
        prismaMock.user.create
            .mockResolvedValueOnce({
                id: 1,  // alice
                email: 'alice@example.com',
                name: 'Alice',
                password: 'hashed_password',
                role: 'USER',
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any)
            .mockResolvedValueOnce({
                id: 2,  // bob
                email: 'bob@example.com',
                name: 'Bob',
                password: 'hashed_password',
                role: 'ADMIN',
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any)
            .mockResolvedValueOnce({
                id: 3,  // charlie
                email: 'charlie@example.com',
                name: 'Charlie',
                password: 'hashed_password',
                role: 'USER',
                createdAt: new Date(),
                updatedAt: new Date(),
            } as any);
        
        await main();
        
        expect(prismaMock.profile.create).toHaveBeenCalledTimes(2);

        expect(prismaMock.profile.create).toHaveBeenNthCalledWith(1, {
            data: {
                bio: 'I love Prisma!',
                userId: 1,
            },
        });
        expect(prismaMock.profile.create).toHaveBeenNthCalledWith(2, {
            data: {
                bio: 'Next.js is awesome!',
                userId: 3,
            },
        }); 
    });

    // d. タグ作成のテスト
    test('3つのタグを作成する', async () => {
        prismaMock.tag.create
            .mockResolvedValueOnce({
                id: 1,
                name: 'Prisma',
                createdAt: new Date(),
            } as any)
            .mockResolvedValueOnce({
                id: 2,
                name: 'Next.js',
                createdAt: new Date(),
            } as any)
            .mockResolvedValueOnce({
                id: 3,
                name: 'TypeScript',
                createdAt: new Date(),
            } as any);
        
        await main();
        
        expect(prismaMock.tag.create).toHaveBeenCalledTimes(3);

        expect(prismaMock.tag.create).toHaveBeenNthCalledWith(1, { data: { name: 'Prisma' } });
        expect(prismaMock.tag.create).toHaveBeenNthCalledWith(2, { data: { name: 'Next.js' } });
        expect(prismaMock.tag.create).toHaveBeenNthCalledWith(3, { data: { name: 'TypeScript' } });
    });

    // e. 投稿作成のテスト
    test('5つの投稿を作成し、適切なタグを関連付ける', async () => {
        // タグのモックを設定
        prismaMock.tag.create
            .mockResolvedValueOnce({ id: 1, name: 'Prisma', createdAt: new Date() } as any)
            .mockResolvedValueOnce({ id: 2, name: 'Next.js', createdAt: new Date() } as any)
            .mockResolvedValueOnce({ id: 3, name: 'TypeScript', createdAt: new Date() } as any);

        // ユーザーのモックを設定
        prismaMock.user.create
            .mockResolvedValueOnce({ id: 1, email: 'alice@example.com', name: 'Alice', password: 'hashed_password', role: 'USER', createdAt: new Date(), updatedAt: new Date() } as any)
            .mockResolvedValueOnce({ id: 2, email: 'bob@exsample.com', name: 'Bob', password: 'hashed_password', role: 'ADMIN', createdAt: new Date(), updatedAt: new Date() } as any)
            .mockResolvedValueOnce({ id: 3, email: 'charlie@exsample.com', name: 'Charlie', password: 'hashed_password', role: 'USER', createdAt: new Date(), updatedAt: new Date() } as any);
        
        await main();
        
        expect(prismaMock.post.create).toHaveBeenCalledTimes(5);

        // 1つ目の投稿: Prisma + TypeScript タグ
        expect(prismaMock.post.create).toHaveBeenNthCalledWith(1, {
            data: {
                title: 'I started using Prisma with TypeScript Project!',
                authorId: 1, // alice.id
                postsTags: {
                    create: [
                        { tagId: 1 }, // prismaTag.id
                        { tagId: 3 }, // typescriptTag.id
                    ]
                },
            },
        });

        // 2つ目の投稿: Next.js タグ
        expect(prismaMock.post.create).toHaveBeenNthCalledWith(2, {
            data: {
                title: 'I need to study Next.js more',
                authorId: 1, // alice.id
                postsTags: {
                    create: [
                        { tagId: 2 }, // nextjsTag.id
                    ]
                },
            },
        });
        
        // 3つ目の投稿: Next.js タグ
        expect(prismaMock.post.create).toHaveBeenNthCalledWith(3, {
            data: {
                title: 'I cannot wait for Next.js Conference',
                authorId: 3, // charlie.id
                postsTags: {
                    create: [
                        { tagId: 2 }, // nextjsTag.id
                    ]
                },
            },
        });
        
        // 4つ目の投稿: Prisma タグ
        expect(prismaMock.post.create).toHaveBeenNthCalledWith(4, {
            data: {
                title: 'I am planning to use Prisma',
                authorId: 3, // charlie.id
                postsTags: {
                    create: [
                        { tagId: 1 }, // prismaTag.id
                    ]
                },
            },
        });
        
        // 5つ目の投稿: TypeScript タグ
        expect(prismaMock.post.create).toHaveBeenNthCalledWith(5, {
            data: {
                title: "I am doing 100 Days' TypeScript Challenge",
                authorId: 3, // charlie.id
                postsTags: {
                    create: [
                        { tagId: 3 }, // typescriptTag.id
                    ]
                },
            },
        });
    });
});
