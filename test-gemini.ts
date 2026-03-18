import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function test() {
    const createWorkflowFunctionDeclaration = {
        name: "createWorkflow",
        description: "Create a complex workflow in the canvas based on user requirements. Break down the user's request into a sequence of nodes and connect them. For example, 'generate an image and then animate it' -> IMAGE_GENERATOR connected to VIDEO_GENERATOR.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                nodes: {
                    type: Type.ARRAY,
                    description: "List of nodes to add to the canvas.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: {
                                type: Type.STRING,
                                description: "A unique temporary ID for this node (e.g., 'node1', 'node2')."
                            },
                            type: {
                                type: Type.STRING,
                                description: "The type of node. Must be one of: 'PROMPT_INPUT', 'IMAGE_GENERATOR', 'VIDEO_GENERATOR', 'AUDIO_GENERATOR', 'VIDEO_ANALYZER', 'IMAGE_EDITOR'."
                            },
                            prompt: {
                                type: Type.STRING,
                                description: "The initial prompt or content for this node, if applicable."
                            }
                        },
                        required: ["id", "type"]
                    }
                },
                connections: {
                    type: Type.ARRAY,
                    description: "List of connections between the nodes.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            from: {
                                type: Type.STRING,
                                description: "The ID of the source node."
                            },
                            to: {
                                type: Type.STRING,
                                description: "The ID of the target node."
                            }
                        },
                        required: ["from", "to"]
                    }
                }
            },
            required: ["nodes"]
        }
    };

    const chat = ai.chats.create({
        model: 'gemini-3.1-pro-preview',
        config: {
            tools: [{ functionDeclarations: [createWorkflowFunctionDeclaration] }],
            toolConfig: {
                functionCallingConfig: {
                    mode: "ANY" as any
                }
            }
        }
    });

    const result = await chat.sendMessage({ message: "帮我拆解需求并自动搭建工作流：先生成一张赛博朋克汽车的图片，然后把它变成视频" });
    console.log("Response text:", result.text);
    console.log("Function calls:", JSON.stringify(result.functionCalls, null, 2));
}

test().catch(console.error);
