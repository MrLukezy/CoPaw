import { useEffect, useRef, useState } from "react";
import { Typography, Card, Spin, Tag } from "antd";
import { useTranslation } from "react-i18next";
import api from "../../api";

const { Title, Text } = Typography;

// 颜色常量
const COLORS = {
  floor: "#e8dcc8",
  floorPattern: "#d9cdb8",
  wall: "#f5f0e6",
  wallAccent: "#e0d5c5",
  desk: "#8b7355",
  deskTop: "#a08060",
  chair: "#4a4a4a",
  chairSeat: "#6a6a6a",
  plant: "#3a7d44",
  plantPot: "#8b4513",
  window: "#87ceeb",
  windowFrame: "#deb887",
  shadow: "rgba(0,0,0,0.1)",
};

// 角色颜色池
const AVATAR_COLORS = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
  "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F",
  "#BB8FCE", "#85C1E9", "#F8B500", "#00CED1",
];

interface Agent {
  name: string;
  emoji?: string;
}

interface Character {
  id: string;
  name: string;
  emoji: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  state: "idle" | "walking" | "working";
  direction: "left" | "right";
  color: string;
  deskIndex: number | null;
  animFrame: number;
  stateTimer: number;
  isWorking: boolean;
}

interface Desk {
  x: number;
  y: number;
  width: number;
  height: number;
  occupied: boolean;
}

export default function PixelOffice() {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 500 });
  const [workingCount, setWorkingCount] = useState(0);
  
  // 使用 ref 存储动画状态，避免重复渲染
  const charactersRef = useRef<Character[]>([]);
  const desksRef = useRef<Desk[]>([]);

  // 获取 Agent 列表
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const sessions = await api.listSessions();
        // 从 sessions 中提取唯一的用户作为 agents
        const uniqueAgents = new Map<string, Agent>();
        sessions?.forEach((s: { user_id?: string; channel?: string }) => {
          if (s.user_id && !uniqueAgents.has(s.user_id)) {
            uniqueAgents.set(s.user_id, {
              name: s.user_id,
              emoji: "🤖",
            });
          }
        });
        
        // 如果没有真实 agents，添加示例
        if (uniqueAgents.size === 0) {
          uniqueAgents.set("CoPaw", { name: "CoPaw", emoji: "🐾" });
          uniqueAgents.set("Assistant", { name: "Assistant", emoji: "🤖" });
          uniqueAgents.set("Helper", { name: "Helper", emoji: "💡" });
        }
        
        setAgents(Array.from(uniqueAgents.values()));
      } catch {
        // 使用示例 agents
        setAgents([
          { name: "CoPaw", emoji: "🐾" },
          { name: "Assistant", emoji: "🤖" },
          { name: "Helper", emoji: "💡" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchAgents();
  }, []);

  // 初始化桌子和角色
  useEffect(() => {
    if (agents.length === 0) return;

    const deskCount = Math.min(agents.length + 2, 6);
    const deskWidth = 80;
    const deskHeight = 50;
    const startX = 80;
    const spacing = 140;

    const newDesks: Desk[] = [];
    for (let i = 0; i < deskCount; i++) {
      newDesks.push({
        x: startX + (i % 3) * spacing,
        y: 180 + Math.floor(i / 3) * 140,
        width: deskWidth,
        height: deskHeight,
        occupied: false,
      });
    }
    desksRef.current = newDesks;

    const newCharacters: Character[] = agents.map((agent, i) => ({
      id: agent.name,
      name: agent.name,
      emoji: agent.emoji || "🤖",
      x: 100 + Math.random() * 300,
      y: 200 + Math.random() * 150,
      targetX: 0,
      targetY: 0,
      state: "idle" as const,
      direction: Math.random() > 0.5 ? "right" : "left",
      color: AVATAR_COLORS[i % AVATAR_COLORS.length],
      deskIndex: null,
      animFrame: Math.floor(Math.random() * 100),
      stateTimer: 10 + Math.random() * 50,
      isWorking: Math.random() > 0.5,
    }));

    // 设置初始目标位置
    newCharacters.forEach((char) => {
      char.targetX = char.x;
      char.targetY = char.y;
    });

    charactersRef.current = newCharacters;
  }, [agents]);

  // 调整画布大小
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCanvasSize({
          width: Math.max(600, rect.width - 48),
          height: Math.max(400, rect.height - 100),
        });
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 绘制像素化矩形
  const drawPixelRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };

  // 绘制办公室背景
  const drawOffice = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // 墙壁
    drawPixelRect(ctx, 0, 0, width, height * 0.35, COLORS.wall);

    // 墙壁纹理
    ctx.fillStyle = COLORS.wallAccent;
    for (let i = 0; i < width; i += 40) {
      ctx.fillRect(i, 0, 2, height * 0.35);
    }

    // 地板
    drawPixelRect(ctx, 0, height * 0.35, width, height * 0.65, COLORS.floor);

    // 地板格子
    ctx.fillStyle = COLORS.floorPattern;
    const tileSize = 30;
    for (let y = height * 0.35; y < height; y += tileSize) {
      for (let x = 0; x < width; x += tileSize) {
        if ((Math.floor(x / tileSize) + Math.floor(y / tileSize)) % 2 === 0) {
          ctx.fillRect(x, y, tileSize, tileSize);
        }
      }
    }

    // 窗户
    const windowWidth = 80;
    const windowHeight = 100;
    const windowY = 20;
    for (let i = 0; i < 3; i++) {
      const wx = 100 + i * 200;
      drawPixelRect(ctx, wx - 5, windowY - 5, windowWidth + 10, windowHeight + 10, COLORS.windowFrame);
      drawPixelRect(ctx, wx, windowY, windowWidth, windowHeight, COLORS.window);
      ctx.fillStyle = COLORS.windowFrame;
      ctx.fillRect(wx + windowWidth / 2 - 2, windowY, 4, windowHeight);
      ctx.fillRect(wx, windowY + windowHeight / 2 - 2, windowWidth, 4);
    }

    // 绘制植物
    const drawPlant = (px: number, py: number) => {
      drawPixelRect(ctx, px, py, 20, 25, COLORS.plantPot);
      drawPixelRect(ctx, px - 3, py - 5, 26, 8, COLORS.plantPot);
      ctx.fillStyle = COLORS.plant;
      ctx.beginPath();
      ctx.arc(px + 10, py - 20, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 3, py - 10, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 17, py - 10, 12, 0, Math.PI * 2);
      ctx.fill();
    };

    drawPlant(20, height * 0.35 + 30);
    drawPlant(width - 50, height * 0.35 + 30);
  };

  // 绘制桌子和电脑
  const drawDesks = (ctx: CanvasRenderingContext2D, desks: Desk[]) => {
    desks.forEach((desk) => {
      // 阴影
      ctx.fillStyle = COLORS.shadow;
      ctx.fillRect(desk.x + 5, desk.y + desk.height + 5, desk.width, 8);

      // 桌腿
      drawPixelRect(ctx, desk.x + 5, desk.y + desk.height - 5, 8, 30, COLORS.desk);
      drawPixelRect(ctx, desk.x + desk.width - 13, desk.y + desk.height - 5, 8, 30, COLORS.desk);

      // 桌面
      drawPixelRect(ctx, desk.x, desk.y, desk.width, desk.height, COLORS.desk);
      drawPixelRect(ctx, desk.x + 3, desk.y + 3, desk.width - 6, desk.height - 10, COLORS.deskTop);

      // 电脑显示器
      const monitorX = desk.x + desk.width / 2 - 15;
      const monitorY = desk.y - 25;
      drawPixelRect(ctx, monitorX, monitorY, 30, 25, "#333");
      drawPixelRect(ctx, monitorX + 2, monitorY + 2, 26, 18, "#4a90d9");
      drawPixelRect(ctx, monitorX + 10, monitorY + 22, 10, 8, "#555");

      // 椅子
      const chairX = desk.x + desk.width / 2 - 15;
      const chairY = desk.y + desk.height + 25;
      drawPixelRect(ctx, chairX + 5, chairY - 25, 20, 25, COLORS.chair);
      drawPixelRect(ctx, chairX, chairY, 30, 8, COLORS.chairSeat);
      drawPixelRect(ctx, chairX + 5, chairY + 8, 5, 15, COLORS.chair);
      drawPixelRect(ctx, chairX + 20, chairY + 8, 5, 15, COLORS.chair);
    });
  };

  // 绘制角色
  const drawCharacter = (ctx: CanvasRenderingContext2D, char: Character, frameCount: number) => {
    const size = 28;
    const x = Math.floor(char.x);
    const y = Math.floor(char.y);

    // 阴影
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.beginPath();
    ctx.ellipse(x + size / 2, y + size + 2, size / 2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // 身体
    if (char.state === "working") {
      // 坐着工作的姿势
      const typing = Math.sin(frameCount * 0.4) * 1;
      drawPixelRect(ctx, x + 4, y + size / 2 + typing, size - 8, size / 2 + 4, char.color);
      
      // 手臂（打字动画）
      const armMove = Math.sin(frameCount * 0.6) * 3;
      drawPixelRect(ctx, x - 2 + armMove, y + size / 2 + 5, 8, 4, char.color);
      drawPixelRect(ctx, x + size - 6 - armMove, y + size / 2 + 5, 8, 4, char.color);
    } else {
      // 站立/行走的姿势
      const bounce = char.state === "walking" ? Math.sin(frameCount * 0.3) * 3 : 0;
      drawPixelRect(ctx, x + 4, y + size / 3 + bounce, size - 8, size / 2 + 8, char.color);
      
      // 腿
      if (char.state === "walking") {
        const legOffset = Math.sin(frameCount * 0.5) * 5;
        drawPixelRect(ctx, x + 6, y + size - 4, 5, 12 + legOffset, char.color);
        drawPixelRect(ctx, x + size - 11, y + size - 4, 5, 12 - legOffset, char.color);
      } else {
        // 站立时轻微晃动
        const idleBounce = Math.sin(frameCount * 0.1) * 0.5;
        drawPixelRect(ctx, x + 6, y + size - 4 + idleBounce, 5, 12, char.color);
        drawPixelRect(ctx, x + size - 11, y + size - 4 + idleBounce, 5, 12, char.color);
      }
    }

    // 头
    ctx.fillStyle = "#FFE4C4";
    const headBounce = char.state === "working" ? Math.sin(frameCount * 0.2) * 1 : 0;
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 4 + headBounce, size / 3, 0, Math.PI * 2);
    ctx.fill();

    // 眼睛（工作时看向电脑）
    ctx.fillStyle = "#333";
    const eyeOffset = char.state === "working" ? 0 : (char.direction === "right" ? 2 : -2);
    ctx.fillRect(x + size / 2 - 4 + eyeOffset, y + size / 4 - 2 + headBounce, 3, 3);
    ctx.fillRect(x + size / 2 + 2 + eyeOffset, y + size / 4 - 2 + headBounce, 3, 3);

    // 名字标签
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    const nameWidth = ctx.measureText(char.name).width;
    drawPixelRect(ctx, x + size / 2 - nameWidth / 2 - 4, y - 20, nameWidth + 8, 14, "rgba(255,255,255,0.9)");
    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillText(char.name, x + size / 2, y - 10);

    // Emoji
    ctx.font = "14px serif";
    ctx.fillText(char.emoji, x + size / 2, y - 28);

    // 工作状态指示器
    if (char.state === "working") {
      // 显示打字气泡
      const dots = "...".substring(0, (Math.floor(frameCount / 15) % 3) + 1);
      ctx.font = "bold 12px monospace";
      ctx.fillStyle = "#4CAF50";
      ctx.fillText("⌨️" + dots, x + size / 2, y - 42);
    }
  };

  // 更新角色状态
  const updateCharacters = (width: number, height: number) => {
    const chars = charactersRef.current;
    const desks = desksRef.current;
    let working = 0;

    chars.forEach((char) => {
      char.animFrame++;
      char.stateTimer--;

      if (char.state === "working") working++;

      // 状态切换
      if (char.stateTimer <= 0) {
        const rand = Math.random();
        if (char.state === "working") {
          // 起身休息
          char.state = "idle";
          char.stateTimer = 30 + Math.random() * 60;
          if (char.deskIndex !== null && desks[char.deskIndex]) {
            desks[char.deskIndex].occupied = false;
            char.deskIndex = null;
          }
        } else if (rand < 0.4 && char.state === "idle") {
          // 开始行走
          char.state = "walking";
          char.targetX = 50 + Math.random() * (width - 100);
          char.targetY = height * 0.45 + Math.random() * (height * 0.45);
          char.stateTimer = 100 + Math.random() * 150;
        } else if (rand < 0.7) {
          // 找空桌子坐下工作
          const emptyDeskIndex = desks.findIndex((d) => !d.occupied);
          if (emptyDeskIndex !== -1) {
            const desk = desks[emptyDeskIndex];
            char.state = "walking";
            char.targetX = desk.x + desk.width / 2 - 14;
            char.targetY = desk.y + desk.height + 30;
            char.deskIndex = emptyDeskIndex;
            char.stateTimer = 150 + Math.random() * 200;
            desks[emptyDeskIndex].occupied = true;
          } else {
            char.stateTimer = 20 + Math.random() * 40;
          }
        } else {
          char.state = "idle";
          char.stateTimer = 30 + Math.random() * 60;
        }
      }

      // 移动逻辑
      if (char.state === "walking") {
        const dx = char.targetX - char.x;
        const dy = char.targetY - char.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 3) {
          const speed = 2;
          char.x += (dx / dist) * speed;
          char.y += (dy / dist) * speed;
          char.direction = dx > 0 ? "right" : "left";
        } else {
          // 到达目标
          if (char.deskIndex !== null) {
            char.state = "working";
            char.stateTimer = 200 + Math.random() * 300;
          } else {
            char.state = "idle";
            char.stateTimer = 30 + Math.random() * 60;
          }
        }
      }
    });

    return working;
  };

  // 主渲染循环
  useEffect(() => {
    if (loading || !canvasRef.current || agents.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameCount = 0;

    const render = () => {
      const { width, height } = canvasSize;
      ctx.clearRect(0, 0, width, height);

      // 绘制场景
      drawOffice(ctx, width, height);
      drawDesks(ctx, desksRef.current);

      // 更新角色状态
      frameCount++;
      if (frameCount % 2 === 0) {
        const working = updateCharacters(width, height);
        setWorkingCount(working);
      }

      // 按 y 坐标排序绘制角色（实现深度效果）
      const sortedChars = [...charactersRef.current].sort((a, b) => a.y - b.y);
      sortedChars.forEach((char) => drawCharacter(ctx, char, frameCount));

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [loading, canvasSize, agents]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ padding: 24, height: "100%" }}>
      <div style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          {t("pixelOffice.title")}
        </Title>
        <Text type="secondary">{t("pixelOffice.description")}</Text>
      </div>

      <Card
        styles={{ body: { padding: 12, display: "flex", justifyContent: "center", background: "#f9f7f4" } }}
      >
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          style={{
            border: "2px solid #e0d5c5",
            borderRadius: 8,
            imageRendering: "pixelated",
          }}
        />
      </Card>

      <div style={{ marginTop: 16, display: "flex", gap: 16, alignItems: "center" }}>
        <Text type="secondary" style={{ fontSize: 12 }}>
          {t("pixelOffice.agentCount", { count: agents.length })}
        </Text>
        <Tag color={workingCount > 0 ? "green" : "default"}>
          {workingCount > 0 
            ? t("pixelOffice.working", { count: workingCount })
            : t("pixelOffice.idle")}
        </Tag>
      </div>
    </div>
  );
}
