// step 1: import the required libraries
import express, { Request, Response } from "express";
import * as cron from "node-cron";

// step 2: create the express app
const app = express();

// step 3: use the express.json middleware
app.use(express.json());

// step 4: define interfaces for scheduled tasks
interface ScheduledTask {
  id: string;
  name: string;
  schedule: string;
  description: string;
  isRunning: boolean;
  lastRun?: Date;
  nextRun?: Date;
  runCount: number;
  task: cron.ScheduledTask;
}

interface TaskLog {
  id: string;
  taskId: string;
  executedAt: Date;
  status: 'success' | 'error';
  message: string;
}

// step 5: storage for tasks and logs
const scheduledTasks = new Map<string, ScheduledTask>();
const taskLogs: TaskLog[] = [];

// step 6: utility functions
const generateId = (): string => Date.now().toString(36) + Math.random().toString(36).substr(2);

const logTaskExecution = (taskId: string, status: 'success' | 'error', message: string) => {
  const log: TaskLog = {
    id: generateId(),
    taskId,
    executedAt: new Date(),
    status,
    message
  };
  taskLogs.push(log);
  
  // Keep only last 100 logs
  if (taskLogs.length > 100) {
    taskLogs.splice(0, taskLogs.length - 100);
  }
};

// step 7: sample scheduled tasks
const createSampleTasks = () => {
  // Every minute task
  const minuteTaskId = generateId();
  const minuteTask = cron.schedule('* * * * *', () => {
    const task = scheduledTasks.get(minuteTaskId);
    if (task) {
      task.runCount++;
      task.lastRun = new Date();
      console.log(`⏰ Minute task executed at ${new Date().toISOString()}`);
      logTaskExecution(minuteTaskId, 'success', 'Minute task completed successfully');
    }
  }, { scheduled: false });

  scheduledTasks.set(minuteTaskId, {
    id: minuteTaskId,
    name: 'Every Minute Task',
    schedule: '* * * * *',
    description: 'Runs every minute for testing',
    isRunning: false,
    runCount: 0,
    task: minuteTask
  });

  // Daily cleanup task
  const dailyTaskId = generateId();
  const dailyTask = cron.schedule('0 0 * * *', () => {
    const task = scheduledTasks.get(dailyTaskId);
    if (task) {
      task.runCount++;
      task.lastRun = new Date();
      console.log(`🧹 Daily cleanup executed at ${new Date().toISOString()}`);
      
      // Simulate cleanup by clearing old logs
      const oldLogsCount = taskLogs.length;
      taskLogs.splice(0, Math.max(0, taskLogs.length - 50));
      
      logTaskExecution(dailyTaskId, 'success', `Cleanup completed. Removed ${oldLogsCount - taskLogs.length} old logs`);
    }
  }, { scheduled: false });

  scheduledTasks.set(dailyTaskId, {
    id: dailyTaskId,
    name: 'Daily Cleanup',
    schedule: '0 0 * * *',
    description: 'Runs daily at midnight to cleanup old data',
    isRunning: false,
    runCount: 0,
    task: dailyTask
  });

  // Weekly report task
  const weeklyTaskId = generateId();
  const weeklyTask = cron.schedule('0 9 * * 1', () => {
    const task = scheduledTasks.get(weeklyTaskId);
    if (task) {
      task.runCount++;
      task.lastRun = new Date();
      console.log(`📊 Weekly report generated at ${new Date().toISOString()}`);
      
      const totalTasks = scheduledTasks.size;
      const runningTasks = Array.from(scheduledTasks.values()).filter(t => t.isRunning).length;
      
      logTaskExecution(weeklyTaskId, 'success', `Weekly report: ${totalTasks} total tasks, ${runningTasks} running`);
    }
  }, { scheduled: false });

  scheduledTasks.set(weeklyTaskId, {
    id: weeklyTaskId,
    name: 'Weekly Report',
    schedule: '0 9 * * 1',
    description: 'Generates weekly report every Monday at 9 AM',
    isRunning: false,
    runCount: 0,
    task: weeklyTask
  });
};

// step 8: create sample tasks
createSampleTasks();

// step 9: create the root endpoint
app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: '⏰ Task Scheduler with node-cron',
    totalTasks: scheduledTasks.size,
    runningTasks: Array.from(scheduledTasks.values()).filter(t => t.isRunning).length,
    totalLogs: taskLogs.length,
    endpoints: {
      'GET /tasks': 'List all scheduled tasks',
      'POST /tasks': 'Create new scheduled task',
      'PUT /tasks/:id/start': 'Start a task',
      'PUT /tasks/:id/stop': 'Stop a task',
      'DELETE /tasks/:id': 'Delete a task',
      'GET /logs': 'Get task execution logs'
    },
    cronPatterns: {
      'Every minute': '* * * * *',
      'Every hour': '0 * * * *',
      'Daily at midnight': '0 0 * * *',
      'Weekly on Monday': '0 9 * * 1',
      'Monthly on 1st': '0 0 1 * *'
    }
  });
});

// step 10: get all tasks
app.get('/tasks', (_req: Request, res: Response) => {
  const tasks = Array.from(scheduledTasks.values()).map(task => ({
    id: task.id,
    name: task.name,
    schedule: task.schedule,
    description: task.description,
    isRunning: task.isRunning,
    lastRun: task.lastRun,
    runCount: task.runCount
  }));
  
  res.json({ tasks });
});

// step 11: create new task
app.post('/tasks', (req: Request, res: Response) => {
  const { name, schedule, description } = req.body;
  
  if (!name || !schedule || !description) {
    return res.status(400).json({ 
      error: 'Missing required fields: name, schedule, description' 
    });
  }
  
  if (!cron.validate(schedule)) {
    return res.status(400).json({ 
      error: 'Invalid cron schedule format' 
    });
  }
  
  const taskId = generateId();
  
  try {
    const cronTask = cron.schedule(schedule, () => {
      const task = scheduledTasks.get(taskId);
      if (task) {
        task.runCount++;
        task.lastRun = new Date();
        console.log(`🔄 Custom task "${task.name}" executed at ${new Date().toISOString()}`);
        logTaskExecution(taskId, 'success', `Custom task "${task.name}" executed successfully`);
      }
    }, { scheduled: false });
    
    const newTask: ScheduledTask = {
      id: taskId,
      name,
      schedule,
      description,
      isRunning: false,
      runCount: 0,
      task: cronTask
    };
    
    scheduledTasks.set(taskId, newTask);
    
    res.status(201).json({
      message: '✅ Task created successfully',
      task: {
        id: newTask.id,
        name: newTask.name,
        schedule: newTask.schedule,
        description: newTask.description
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// step 12: start/stop tasks
app.put('/tasks/:id/start', (req: Request, res: Response) => {
  const { id } = req.params;
  const task = scheduledTasks.get(id);
  
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  if (task.isRunning) {
    return res.status(400).json({ error: 'Task is already running' });
  }
  
  task.task.start();
  task.isRunning = true;
  
  res.json({ 
    message: `▶️ Task "${task.name}" started`,
    task: { id: task.id, name: task.name, isRunning: task.isRunning }
  });
});

app.put('/tasks/:id/stop', (req: Request, res: Response) => {
  const { id } = req.params;
  const task = scheduledTasks.get(id);
  
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  if (!task.isRunning) {
    return res.status(400).json({ error: 'Task is not running' });
  }
  
  task.task.stop();
  task.isRunning = false;
  
  res.json({ 
    message: `⏸️ Task "${task.name}" stopped`,
    task: { id: task.id, name: task.name, isRunning: task.isRunning }
  });
});

// step 13: delete task
app.delete('/tasks/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const task = scheduledTasks.get(id);
  
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  task.task.destroy();
  scheduledTasks.delete(id);
  
  res.json({ 
    message: `🗑️ Task "${task.name}" deleted successfully`
  });
});

// step 14: get task logs
app.get('/logs', (req: Request, res: Response) => {
  const { taskId, limit = '50' } = req.query;
  
  let filteredLogs = taskLogs;
  
  if (taskId) {
    filteredLogs = taskLogs.filter(log => log.taskId === taskId);
  }
  
  const limitNum = parseInt(limit as string);
  const recentLogs = filteredLogs.slice(-limitNum);
  
  res.json({
    logs: recentLogs,
    total: filteredLogs.length,
    showing: recentLogs.length
  });
});

// step 15: start the server
app.listen(4000, () => {
  console.log('🚀 Task scheduler server running at http://localhost:4000');
  console.log('⏰ Sample tasks created but not started. Use API to start them.');
});
