# 分布式系统与 Kubernetes (K8s) 专家级指南 (P7+/T7)

当系统规模从单机演进到分布式集群，复杂度会呈指数级上升。本指南涵盖了分布式系统的核心理论、微服务治理、容器化技术以及 K8s 在生产环境中的深度应用。

---

## 第一章：分布式系统核心理论

### 1.1 CAP 定理：架构师的权衡艺术
在一个分布式系统中，不可能同时满足以下三点：
-   **C (Consistency)**：一致性。所有节点在同一时刻看到相同的数据。
-   **A (Availability)**：可用性。每个请求都能收到成功或失败的响应。
-   **P (Partition Tolerance)**：分区容错性。系统在网络分区（部分节点断开）时仍能继续运行。

**结论**：在分布式环境下，P 是必须保证的，因此架构师必须在 **CP**（牺牲可用性，如 ZooKeeper）和 **AP**（牺牲一致性，如 Eureka/Cassandra）之间做权衡。

### 1.2 BASE 理论：互联网架构的基石
-   **BA (Basically Available)**：基本可用。
-   **S (Soft state)**：软状态。允许数据在不同节点同步时存在中间状态。
-   **E (Eventually consistent)**：最终一致性。这是互联网分布式系统追求的最高目标。

---

## 第二章：微服务治理——高可用体系

### 2.1 服务发现与负载均衡
-   **服务注册中心**：Consul, Nacos, Etcd。解决“谁在哪里”的问题。
-   **负载均衡**：客户端 LB（如 Ribbon） vs 服务端 LB（如 Nginx/LVS）。

### 2.2 稳定性三板斧：熔断、限流、降级
1.  **熔断 (Circuit Breaker)**：当下游服务故障时，及时切断调用，防止“雪崩效应”。常用工具：Hystrix, Sentinel。
2.  **限流 (Rate Limiting)**：保护系统不被海量请求冲垮。常用算法：**令牌桶 (Token Bucket)**、**漏桶 (Leaky Bucket)**。
3.  **降级 (Fallback)**：在系统压力过大时，停掉非核心业务（如评论、推荐），保证核心业务（如支付、下单）可用。

---

## 第三章：容器化技术深度实践 (Docker)

### 3.1 Docker 的底层隔离机制
-   **Namespace**：实现资源隔离（进程、网络、挂载点等）。
-   **Cgroups**：实现资源限制（CPU、内存、磁盘 I/O 等）。
-   **UnionFS**：实现分层镜像存储。

### 3.2 镜像优化实战
-   **多阶段构建 (Multi-stage Build)**：大幅减小最终镜像体积。
-   **选择精简基础镜像**：如使用 `node:alpine` 替代完整的 `node:latest`。

---

## 第四章：Kubernetes (K8s) 编排之美

### 4.1 K8s 核心组件
-   **Control Plane (Master)**: API Server, Scheduler, Controller Manager, **Etcd** (存储状态)。
-   **Node (Worker)**: Kubelet, Kube-proxy, Container Runtime。

### 4.2 核心对象与生产实践
1.  **Pod**：K8s 的最小调度单位。
2.  **Deployment**：声明式管理 Pod，支持 **滚动更新 (Rolling Update)** 和回滚。
3.  **Service**：定义一组 Pod 的访问策略，实现集群内负载均衡。
4.  **Ingress**：管理外部访问集群内部服务的入口（HTTP/HTTPS 路由）。

### 4.3 零宕机部署策略
-   **Readiness Probe (就绪探针)**：确保 Pod 只有在准备好接收流量时才被加入 Service。
-   **Liveness Probe (存活探针)**：监控 Pod 运行状态，若异常则自动重启。

---

## 第五章：大厂面试真题 (字节跳动/阿里/AWS)

#### 💡 Q1: 谈谈分布式事务的解决方案？

**专家级回答**：
分布式事务主要解决跨服务的数据一致性问题。常见方案包括：
1.  **2PC (两阶段提交)**：强一致性，但性能差，存在同步阻塞问题。
2.  **TCC (Try-Confirm-Cancel)**：应用层实现的补偿机制，性能好，但开发成本极高。
3.  **Saga 模式**：长事务解决方案，通过一系列本地事务和补偿事务实现最终一致性。
4.  **消息队列 + 本地事务表**：这是互联网最常用的方案。利用 MQ 的可靠性投递保证下游服务最终处理成功。

#### 💡 Q2: K8s 中 Pod 之间是如何通信的？

**专家级回答**：
K8s 遵循“每个 Pod 拥有独立 IP”的模型。通信分为三种场景：
1.  **同一个 Pod 内**：通过 `localhost` 通信（共享 Network Namespace）。
2.  **Pod 到 Pod (同节点)**：通过虚拟网桥（如 `cbr0`）直接转发。
3.  **Pod 到 Pod (跨节点)**：通过 **CNI 网络插件**（如 Flannel 的 UDP/VXLAN 封装、Calico 的 BGP 路由）实现跨节点的二层或三层互通。

#### 💡 Q3: 如何处理 K8s 生产环境中的“惊群效应”或大流量冲击？

**专家级回答**：
1.  **HPA (Horizontal Pod Autoscaler)**：根据 CPU/内存利用率或自定义指标（如 QPS）自动扩缩容 Pod 数量。
2.  **Cluster Autoscaler**：当集群资源不足时，自动向云厂商申请新的物理节点。
3.  **PDB (Pod Disruption Budget)**：在维护或缩容时，限制同时失效的 Pod 数量，保证服务可用性。
4.  **服务网格 (Service Mesh - Istio)**：实现更精细化的流量治理、重试机制和超时控制。
