<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Message;
use Illuminate\Support\Facades\Validator;

class MessageController extends Controller
{
    /**
     * Search for messages by target name (paginated to support 1000+ entries).
     */
    public function search(Request $request)
    {
        $name = trim($request->query('name'));

        if (empty($name)) {
            return response()->json([], 200);
        }

        // Pagination parameters
        $page = max(1, intval($request->query('page', 1)));
        $limit = 12; // Limit 12 messages per page to keep rendering optimal

        $query = Message::whereRaw('LOWER(target_name) = ?', [strtolower($name)]);
        $total = $query->count();

        $messages = $query->latest()
            ->skip(($page - 1) * $limit)
            ->take($limit)
            ->get();

        // Return JSON array to keep unit test compatibility, using headers to communicate pagination metadata
        $hasMore = ($total > $page * $limit) ? 'true' : 'false';

        return response()->json($messages, 200)
            ->header('X-Total-Count', $total)
            ->header('X-Has-More', $hasMore);
    }

    /**
     * Store a new message.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'target_name' => 'required|string|max:100',
            'content' => 'required|string|max:1000',
        ], [
            'target_name.required' => 'Nama tujuan tidak boleh kosong.',
            'target_name.max' => 'Nama tujuan terlalu panjang (maksimal 100 karakter).',
            'content.required' => 'Isi pesan tidak boleh kosong.',
            'content.max' => 'Isi pesan terlalu panjang (maksimal 1000 karakter).',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'errors' => $validator->errors()
            ], 422);
        }

        $targetName = trim($request->input('target_name'));
        $content = trim($request->input('content'));

        // Reject if input contains HTML tags or scripts to protect against XSS
        // Improved regex /<[a-zA-Z\/][^>]*>/ to prevent false positives like "<3" or mathematical expressions "a < b"
        if (preg_match('/<[a-zA-Z\/][^>]*>/', $content) || preg_match('/<[a-zA-Z\/][^>]*>/', $targetName)) {
            return response()->json([
                'status' => 'error',
                'errors' => [
                    'content' => ['Pesan tidak boleh mengandung tag HTML atau script berbahaya.']
                ]
            ], 422);
        }

        // Safe pass-through after validation blocks actual HTML tags, avoiding naive strip_tags truncation bugs
        $cleanTargetName = $targetName;
        $cleanContent = $content;

        // Double check length
        if (empty($cleanTargetName) || empty($cleanContent)) {
            return response()->json([
                'status' => 'error',
                'errors' => [
                    'content' => ['Isi pesan atau nama tujuan tidak boleh kosong.']
                ]
            ], 422);
        }

        $message = Message::create([
            'target_name' => $cleanTargetName,
            'content' => $cleanContent,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Pesan berhasil dikirim!',
            'data' => $message
        ], 200);
    }
}
