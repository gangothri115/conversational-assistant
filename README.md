# Conversational E-commerce Assistant

An AI-powered conversational e-commerce application that allows users to explore products, compare items, manage their shopping cart, and handle customer service requests through a natural language chat interface.

The application combines conversational AI with interactive UI components to create a more intuitive and engaging shopping experience.

## ✨ Key Features

### 1. AI-Powered Conversational Assistant
- Interact with the shopping assistant using natural language.
- Search and discover products through conversations.
- Ask follow-up questions about products.
- Receive relevant product recommendations and information.

### 2. Interactive Product Browsing
- Display products using dynamic product cards.
- View detailed product information.
- Explore product images, descriptions, and prices.
- Display product information in structured tables.

### 3. Product Comparison
- Select multiple products for comparison.
- Compare product prices and weights.
- Sort products by price or weight.
- View comparisons through interactive bar charts.
- Switch between price and weight chart views.

### 4. Shopping Cart Management
- Add products to the shopping cart.
- Increase or decrease product quantities.
- Remove individual products.
- Clear the entire cart.
- Calculate the cart subtotal automatically.
- Maintain cart data using browser local storage.

### 5. Order Management
- View available demo orders.
- Explore individual order details.
- View order IDs, dates, prices, products, and statuses.

### 6. Customer Service Workflows
- Submit product return requests.
- Register customer complaints.
- Handle order cancellation requests.
- Display updated demo order statuses.

### 7. User Interface
- Dark mode and light mode.
- Responsive layout.
- Interactive UI components.
- Dynamic product cards, charts, tables, and forms.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| AI Integration | Google Gemini API |
| API Integration | OpenAI-compatible API client |
| Data Visualization | Recharts |
| State Management | Zustand |
| Browser Storage | Local Storage |
| Version Control | Git and GitHub |

---

## 🏗️ Project Architecture

The application follows a component-based architecture.

```text
conversational-assistant/
│
├── app/
│   └── api/
│       └── tools/
│
├── components/
│   ├── chat.tsx
│   ├── cart-drawer.tsx
│   └── ...
│
├── config/
│   ├── data/
│   ├── ui/
│   ├── components-definition.ts
│   ├── functions.ts
│   ├── tools-list.ts
│   ├── user-actions.ts
│   └── constants.ts
│
├── lib/
│   ├── assistant.ts
│   ├── tools/
│   └── ...
│
├── public/
│
├── .env
├── .gitignore
├── package.json
└── README.md
```

### How It Works

1. The user sends a message through the chat interface.
2. The application processes the conversation.
3. The AI assistant interprets the user's request.
4. Relevant tools are invoked when required.
5. The application generates appropriate interactive UI components.
6. Users interact with the displayed products, charts, tables, and forms.
7. Shopping cart and selected demo application data are maintained through browser storage where implemented.

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/gangothri115/conversational-assistant.git
```

### 2. Navigate to the Project Directory

```bash
cd conversational-assistant
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder with your own API key.

**Important:** Never expose API keys in frontend code or commit your `.env` file to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

Open the following address in your browser:

```text
http://localhost:3000
```

### 6. Create a Production Build

```bash
npm run build
```

---

## 🔐 Security Considerations

- Store API credentials in environment variables.
- Keep sensitive configuration files out of version control.
- Avoid exposing API keys in client-side code.
- Validate user inputs and handle API errors appropriately.

---

## 🚀 Future Scope

The application can be extended with:

- User authentication and profile management.
- Database integration for persistent user and order records.
- Real product inventory and availability.
- Payment gateway integration.
- Real order processing and tracking.
- Personalized product recommendations.
- Advanced analytics and shopping insights.

---

## 👩‍💻 Project Information

**Project Name:** Conversational E-commerce Assistant

**Category:** Artificial Intelligence / E-commerce

**Development Focus:** AI-powered conversational shopping experience with dynamic user interfaces.

**Repository:**  
https://github.com/gangothri115/conversational-assistant

---

## 📄 License

This project is developed for educational and demonstration purposes.