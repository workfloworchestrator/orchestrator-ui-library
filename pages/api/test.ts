// Todo remove before merging to main
// @ts-ignore
export default function handler(req, res) {
    // Handle the incoming request and send a response
    res.status(500).json({ message: 'Hello from the API!' });
    throw new Error('Error thrown by API endpoint: /api/test');
}
