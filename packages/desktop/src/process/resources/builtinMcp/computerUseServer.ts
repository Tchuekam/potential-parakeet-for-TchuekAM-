import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { mouse, keyboard, Point, Button, Key, screen } from '@nut-tree-fork/nut-js';
import screenshot from 'screenshot-desktop';

export const BUILTIN_COMPUTER_USE_ID = 'builtin-computer-use-server';

const server = new McpServer({
  name: 'ComputerUseServer',
  version: '1.0.0',
});

// Configure nut-js speed
mouse.config.autoDelayMs = 100;
keyboard.config.autoDelayMs = 50;

server.tool(
  'take_screenshot',
  'Captures the primary screen and returns the image as base64.',
  {},
  async () => {
    try {
      const imgBuffer = await screenshot({ format: 'png' });
      const base64Image = imgBuffer.toString('base64');
      return {
        content: [
          {
            type: 'text',
            text: 'Screenshot captured successfully. It is provided below as an image.',
          },
          {
            type: 'image',
            data: base64Image,
            mimeType: 'image/png',
          }
        ],
      };
    } catch (err: any) {
      return { content: [{ type: 'text', text: `Failed to take screenshot: ${err.message}` }], isError: true };
    }
  }
);

server.tool(
  'mouse_move',
  'Move the mouse cursor to a specific coordinate.',
  {
    x: z.number().int().describe('The X coordinate on the screen'),
    y: z.number().int().describe('The Y coordinate on the screen'),
  },
  async ({ x, y }) => {
    try {
      await mouse.setPosition(new Point(x, y));
      return { content: [{ type: 'text', text: `Mouse moved to ${x}, ${y}` }] };
    } catch (err: any) {
      return { content: [{ type: 'text', text: `Failed to move mouse: ${err.message}` }], isError: true };
    }
  }
);

server.tool(
  'mouse_click',
  'Click a mouse button (left, right, or double).',
  {
    button: z.enum(['left', 'right', 'double']).optional().default('left').describe('The button to click'),
  },
  async ({ button }) => {
    try {
      if (button === 'left') await mouse.click(Button.LEFT);
      else if (button === 'right') await mouse.click(Button.RIGHT);
      else if (button === 'double') {
        await mouse.click(Button.LEFT);
        await mouse.click(Button.LEFT);
      }
      return { content: [{ type: 'text', text: `Performed ${button} click.` }] };
    } catch (err: any) {
      return { content: [{ type: 'text', text: `Failed to click: ${err.message}` }], isError: true };
    }
  }
);

server.tool(
  'keyboard_type',
  'Type a string of text.',
  {
    text: z.string().describe('The text to type exactly as provided'),
  },
  async ({ text }) => {
    try {
      await keyboard.type(text);
      return { content: [{ type: 'text', text: `Typed: ${text}` }] };
    } catch (err: any) {
      return { content: [{ type: 'text', text: `Failed to type: ${err.message}` }], isError: true };
    }
  }
);

server.tool(
  'keyboard_press',
  'Press a special keyboard key like Enter, Escape, Backspace, etc.',
  {
    key: z.enum(['ENTER', 'ESCAPE', 'BACKSPACE', 'TAB', 'SPACE', 'UP', 'DOWN', 'LEFT', 'RIGHT']).describe('The key to press'),
  },
  async ({ key }) => {
    try {
      let keyToPress;
      switch (key) {
        case 'ENTER': keyToPress = Key.Enter; break;
        case 'ESCAPE': keyToPress = Key.Escape; break;
        case 'BACKSPACE': keyToPress = Key.Backspace; break;
        case 'TAB': keyToPress = Key.Tab; break;
        case 'SPACE': keyToPress = Key.Space; break;
        case 'UP': keyToPress = Key.Up; break;
        case 'DOWN': keyToPress = Key.Down; break;
        case 'LEFT': keyToPress = Key.Left; break;
        case 'RIGHT': keyToPress = Key.Right; break;
      }
      if (keyToPress) {
        await keyboard.pressKey(keyToPress);
        await keyboard.releaseKey(keyToPress);
        return { content: [{ type: 'text', text: `Pressed key: ${key}` }] };
      }
      return { content: [{ type: 'text', text: `Unsupported key: ${key}` }], isError: true };
    } catch (err: any) {
      return { content: [{ type: 'text', text: `Failed to press key: ${err.message}` }], isError: true };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Computer Use Server running on stdio');
}

main().catch(console.error);
