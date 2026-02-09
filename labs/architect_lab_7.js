/**
 * 【架构师实验：轻量级 IoC/DI 容器实现】
 * 
 * 目标：不依赖 NestJS，手写一个依赖注入容器。
 * 核心原理：
 * 1. 注册 (Register)：将类或实例存入容器。
 * 2. 注入 (Inject)：自动识别构造函数参数，从容器中抓取依赖。
 */

class Container {
    constructor() {
        this.services = new Map();
    }

    // 注册服务
    register(name, definition, dependencies = []) {
        this.services.set(name, { definition, dependencies });
    }

    // 获取服务（自动处理依赖）
    get(name) {
        const service = this.services.get(name);
        if (!service) throw new Error(`Service ${name} not found`);

        const { definition, dependencies } = service;

        // 递归解析依赖
        const resolvedDependencies = dependencies.map(dep => this.get(dep));

        // 如果是类，则实例化；如果是普通函数或对象，则直接返回/执行
        if (typeof definition === 'function' && /^\s*class\s+/.test(definition.toString())) {
            return new definition(...resolvedDependencies);
        }
        return definition;
    }
}

// --- 模拟业务场景 ---

// 1. 数据访问层
class UserRepository {
    getUser(id) {
        return { id, name: 'Architect User', role: 'Senior' };
    }
}

// 2. 业务逻辑层 (依赖 UserRepository)
class UserService {
    constructor(userRepo) {
        this.userRepo = userRepo;
    }

    getUserInfo(id) {
        console.log('UserService: Fetching user...');
        return this.userRepo.getUser(id);
    }
}

// 3. 控制层 (依赖 UserService)
class UserController {
    constructor(userService) {
        this.userService = userService;
    }

    handleRequest(req) {
        const user = this.userService.getUserInfo(req.userId);
        console.log('UserController: Response ->', user);
    }
}

// --- 容器化管理 ---

const container = new Container();

// 注册所有服务，并声明依赖关系
container.register('userRepo', UserRepository);
container.register('userService', UserService, ['userRepo']); // 声明 userService 依赖 userRepo
container.register('userController', UserController, ['userService']);

// --- 运行 ---
console.log('--- 实验开始：纯手动 IoC 容器 ---');
const controller = container.get('userController');
controller.handleRequest({ userId: 1 });

/**
 * 【面试思考题】
 * 1. 为什么这种模式被称为“控制反转 (IoC)”？
 * 2. 如果不使用容器，手动 new UserController(new UserService(new UserRepository())) 有什么缺点？
 */
