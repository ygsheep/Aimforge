# 开发流水线 (Development Pipeline)

本项目使用 **TDD** (Test-Driven Development) 和 **BDD** (Behavior-Driven Development) 进行开发。

## TDD 流程

```
红 → 绿 → 重构
```

1. **红 (Red)** - 编写失败的测试
   - 明确需求，写出测试用例
   - 运行测试，确认失败

2. **绿 (Green)** - 编写最小实现
   - 编写代码使测试通过
   - 不追求完美，只求通过

3. **重构 (Refactor)**
   - 改善代码质量
   - 确保测试仍然通过

## BDD 流程

使用 Gherkin 语法描述行为：

```gherkin
Feature: 用户登录功能

  Scenario: 使用正确凭证登录
    Given 用户在登录页面
    When 输入用户名 "admin" 和密码 "password123"
    And 点击登录按钮
    Then 应该显示欢迎页面
    And 显示用户名为 "admin"
```

## 开发工作流

### 1. 任务分析

```
需求 → 验收标准 → 测试用例
```

- 明确用户故事和需求
- 定义验收标准
- 拆分为可测试的场景

### 2. 编写测试 (TDD + BDD)

**单元测试 (Unit Tests)**

```javascript
// 示例：calculate.test.js
describe('calculate', () => {
  it('should add two numbers', () => {
    expect(add(2, 3)).toBe(5);
  });
});
```

**行为测试 (BDD)**

```javascript
// 示例：calculator.feature.js
import { test, expect } from '@playwright/test';

test('calculator adds numbers', async ({ page }) => {
  await page.goto('/calculator');
  await page.click('text=2');
  await page.click('text=+');
  await page.click('text=3');
  await page.click('text==');
  await expect(page.locator('.result')).toHaveText('5');
});
```

### 3. 运行测试

```bash
# 运行所有测试
npm test

# 运行单元测试
npm run test:unit

# 运行 BDD 测试
npm run test:e2e

# 运行测试并监视文件变化
npm run test:watch
```

### 4. 代码覆盖

```bash
# 生成覆盖率报告
npm run test:coverage
```

目标：单元测试覆盖率 ≥ 80%

## 工具推荐

| 层级 | 工具 |
|------|------|
| 测试框架 | Jest, Mocha, PyTest |
| BDD 框架 | Cucumber, Behave, Playwright |
| 断言库 | Chai, AssertJ, Should.js |
| Mock 库 | Jest Mock, Sinon, Mockery |
| 覆盖率 | Istanbul, Coverage.py |

## Git 工作流

```
feature/xxx → develop → main
```

1. 从 `develop` 创建特性分支
2. TDD 方式开发功能
3. 编写 BDD 场景验证行为
4. 提交 Pull Request
5. 代码审查通过后合并

## 提交规范

```
<type>(<scope>): <subject>

<body>

<footer>
```

类型：
- `feat`: 新功能
- `fix`: Bug 修复
- `refactor`: 重构
- `test`: 测试
- `docs`: 文档

示例：

```
feat(auth): 添加用户登录功能

- 实现用户名密码验证
- 添加 JWT token 生成
- 集成 BDD 登录场景测试

Closes #123
```

## 质量门禁

在合并前必须满足：

- [ ] 所有单元测试通过
- [ ] 所有 BDD 场景通过
- [ ] 代码覆盖率 ≥ 80%
- [ ] 无 lint 错误
- [ ] 代码审查通过