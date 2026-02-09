# DevOps 自动化流水线与工程化专家篇 (P7+/T7)

本篇旨在帮助开发者从“写代码”进阶到“管控代码生命周期”。在 P7+/T7 级别，DevOps 不仅仅是写 Jenkinsfile，而是构建一套**稳定、安全、可观测且高效**的自动化交付体系。

---

## 第一章：CI/CD 核心原理与流水线设计

### 1.1 从 CI/CD 到 GitOps
-   **CI (持续集成)**：核心是“快速反馈”。通过自动化测试和构建，确保合并进主分支的代码是高质量的。
-   **CD (持续交付/部署)**：核心是“安全发布”。
    -   **持续交付**：代码自动到 Staging 环境，手动点击发布到 Production。
    -   **持续部署**：代码通过所有测试后自动发布到 Production。
-   **GitOps**：以 Git 仓库作为基础设施和应用的“单一真理来源”。所有变更通过 PR 触发，通过控制器（如 ArgoCD）确保集群状态与 Git 描述一致。

### 1.2 高性能流水线设计原则
1.  **并行化 (Parallelization)**：测试、构建任务并行执行，缩短反馈周期。
2.  **缓存 (Caching)**：Node_modules, Maven Repo, Docker Layer 缓存是提速关键。
3.  **增量构建 (Incremental Build)**：仅构建受变更影响的模块（Monorepo 场景下尤为重要）。
4.  **不可变基础设施 (Immutable Infrastructure)**：发布产物应该是版本化的 Docker 镜像，而非直接在服务器上改配置。

### 1.3 核心工具实战：GitHub Actions / Jenkins
-   **Jenkinsfile (Declarative)**：
    ```groovy
    pipeline {
        agent any
        stages {
            stage('Build') {
                steps {
                    sh 'npm install && npm run build'
                }
            }
            stage('Test') {
                parallel {
                    stage('Unit Test') { steps { sh 'npm run test:unit' } }
                    stage('E2E Test') { steps { sh 'npm run test:e2e' } }
                }
            }
        }
    }
    ```

---

## 第二章：基础设施即代码 (IaC)

### 2.1 为什么需要 IaC？
手动配置服务器（Click-ops）会导致“配置漂移”和不可复现性。IaC 将基础设施配置代码化、版本化。

### 2.2 核心工具对比
-   **Terraform (声明式)**：管理云资源（VPC, EC2, RDS）。
    -   *核心概念*：`State file` (记录当前资源状态), `Plan` (预览变更), `Apply` (执行变更)。
-   **Ansible (过程式/声明式)**：管理服务器内部配置（安装软件、修改配置文件）。
    -   *核心概念*：`Playbook` (配置剧本), `Inventory` (资产列表)。

---

## 第三章：质量门禁与安全 (DevSecOps)

### 3.1 质量门禁 (Quality Gates)
在流水线中强制执行标准：
-   **静态代码分析 (SAST)**：SonarQube。检查代码规范、重复率、潜在 Bug。
-   **单元测试覆盖率**：强制要求覆盖率 > 80%。

### 3.2 软件供应链安全
-   **依赖项扫描 (SCA)**：Snyk 或 GitHub Dependabot。识别 `npm install` 引入的有漏洞的第三方库。
-   **容器镜像扫描**：Trivy。检查 Docker 基础镜像中的 CVE 漏洞。
-   **密钥泄露预防**：GitLeaks。防止程序员将 AWS Key 或数据库密码提交到 Git 仓库。

---

## 第四章：全链路监控与可观测性 (Observability)

### 4.1 监控的三大支柱
1.  **Metrics (指标)**：Prometheus + Grafana。回答“系统健康吗？”（CPU、内存、QPS）。
2.  **Logging (日志)**：ELK (Elasticsearch, Logstash, Kibana)。回答“发生了什么？”。
3.  **Tracing (链路追踪)**：Jaeger / Skywalking。回答“请求在哪里卡住了？”（分布式调用链）。

### 4.2 黄金指标 (The Four Golden Signals)
-   **延迟 (Latency)**：服务请求所需时间。
-   **流量 (Traffic)**：系统承受的负载（QPS）。
-   **错误 (Errors)**：请求失败的比例。
-   **饱和度 (Saturation)**：系统资源利用率。

---

## 第五章：大厂面试真题 (DevOps 专家级)

### Q1: 如何设计一个支持多环境（Dev/Test/Prod）的流水线？
-   **考察点**：配置分离与产物一致性。
-   **标准回答**：
    1.  **一次构建，多次部署**：同一个 Docker 镜像在所有环境运行，严禁在生产环境重新构建镜像。
    2.  **配置外部化**：通过环境变量（ConfigMap/Secret）或配置中心（Apollo/Nacos）注入环境差异，而非硬编码。
    3.  **环境对等性**：尽量保持测试环境与生产环境架构一致。

### Q2: 蓝绿发布 vs 灰度发布 (金丝雀) 的区别及适用场景？
-   **蓝绿发布**：两套完全一样的系统，切流量。优点是回滚快，缺点是资源成本翻倍。
-   **灰度发布**：先切 5% 流量到新版本，观察无误后逐步扩大。优点是安全性最高，适合核心业务。

### Q3: 生产环境 CPU 飙升，你的排查步骤是什么？
-   **考察点**：应急响应与工具链掌握。
-   **步骤**：
    1.  **看板确认**：查看 Grafana 指标，确认是单机还是集群现象。
    2.  **日志分析**：ELK 查看是否有大量 Error 日志。
    3.  **实时采样**：
        -   Linux: `top` (看进程), `top -Hp <pid>` (看线程)。
        -   Node.js: 使用 `clinic.js` 或 `v8-profiler` 生成 CPU Profile。
        -   Java: `jstack` / `arthas`。
    4.  **关联变更**：检查最近 1 小时是否有代码发布或配置变更。

---

## 结语
DevOps 的终极目标是**赋能开发者**。优秀的 DevOps 体系应该让开发者能够“自助式”地完成从开发到上线、监控的全流程，而不需要频繁请求运维支持。
