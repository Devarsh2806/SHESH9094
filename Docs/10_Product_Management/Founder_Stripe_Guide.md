# Founder's Guide: Setting Up Your Payment Engine (Stripe)

## Objective: A first-time founder's roadmap to global monetization

---

### Step 1: Create Your Stripe Account

1. Go to [Stripe.com](https://stripe.com) and sign up for a free account.
2. Complete your **Account Activation** (you will need your bank details to receive payouts).
3. In your Stripe Dashboard, toggle the **"Test Mode"** switch at the top right.

### Step 2: Get Your Secret Keys

1. Navigate to **Developers > API Keys**.
2. Copy your **Secret Key** (`sk_test_...`).
3. Add it to your backend `.env` file:

   ```bash
   STRIPE_SECRET_KEY=your_secret_key_here
   ```

### Step 3: Create Your Products

1. Navigate to **Product Catalog**.
2. Click **"Add Product"**.
3. Create two products:
   - **Pro Pro Monthly**: Set price to your choice (e.g., $9).
   - **Pro Pro Yearly**: Set price to your choice (e.g., $89).
4. Copy the **Price IDs** (`price_...`) and update them in `backend/services/payment_service.py`.

### Step 4: Setup Your Success/Cancel Pages

1. Ensure your `FRONTEND_URL` in `.env` is set correctly (e.g., your Vercel URL).
2. The code I've written will automatically redirect users back to your app with a `/success` or `/cancel` parameter.

### Step 5: Going Live

1. Once you have verified the checkout flow in "Test Mode," toggle "Test Mode" **OFF**.
2. Copy your **Live Secret Keys** and update your Production Environment Variables on Railway.app.

---

> [!TIP]
> **Safety First**: Never share your `Secret Key` on GitHub or public forums. Always use the `.env` system I have set up for you.
