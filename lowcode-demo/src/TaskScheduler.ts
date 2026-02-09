/**
 * 任务调度器 (Scheduler)
 * 支持任务优先级、批量处理与时间分片 (Time Slicing)
 */
export class TaskScheduler {
  private queue: Array<() => void> = [];
  private isProcessing = false;
  private frameDeadline = 0;
  private channel = new MessageChannel();

  constructor() {
    this.channel.port1.onmessage = () => this.workLoop();
  }

  /**
   * 调度一个任务
   */
  scheduleTask(task: () => void) {
    this.queue.push(task);
    if (!this.isProcessing) {
      this.isProcessing = true;
      // 使用宏任务启动调度，确保不阻塞当前同步代码
      this.channel.port2.postMessage(null);
    }
  }

  private workLoop = () => {
    // 设置每帧的时间片 (例如 5ms)
    this.frameDeadline = performance.now() + 5;
    
    while (this.queue.length > 0 && performance.now() < this.frameDeadline) {
      const task = this.queue.shift();
      if (task) {
        try {
          task();
        } catch (e) {
          console.error('Scheduler task error:', e);
        }
      }
    }

    if (this.queue.length > 0) {
      // 没跑完，下一帧继续
      this.channel.port2.postMessage(null);
    } else {
      this.isProcessing = false;
    }
  };
}

export const scheduler = new TaskScheduler();
