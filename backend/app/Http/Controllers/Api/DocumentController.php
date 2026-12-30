<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Document;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DocumentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Document::with(['uploader:id,name', 'department:id,name']);

        if ($request->filled('category')) {
            $query->byCategory($request->category);
        }
        if ($request->filled('search')) {
            $query->where('title', 'like', "%{$request->search}%");
        }
        if ($request->filled('department_id')) {
            $query->where('department_id', $request->department_id);
        }

        $documents = $query->orderByDesc('created_at')->paginate($request->per_page ?? 25);

        return response()->json($documents);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|max:20480', // 20MB
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'category' => 'required|in:policy,report,template,compliance,media,other',
            'department_id' => 'nullable|exists:departments,id',
            'is_public' => 'nullable|boolean',
        ]);

        $file = $request->file('file');
        $path = $file->store('documents', 'local');

        $document = Document::create([
            'title' => $request->title,
            'description' => $request->description,
            'category' => $request->category,
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'file_type' => $file->getClientOriginalExtension(),
            'file_size' => $file->getSize(),
            'uploaded_by' => $request->user()->id,
            'department_id' => $request->department_id,
            'is_public' => $request->boolean('is_public', false),
        ]);

        AuditLog::log('create', 'document', "Uploaded document: {$document->title}");

        return response()->json($document->load('uploader', 'department'), 201);
    }

    public function show(Document $document): JsonResponse
    {
        return response()->json($document->load('uploader', 'department'));
    }

    public function download(Document $document)
    {
        if (! Storage::disk('local')->exists($document->file_path)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return Storage::disk('local')->download($document->file_path, $document->file_name);
    }

    public function destroy(Document $document): JsonResponse
    {
        AuditLog::log('delete', 'document', "Deleted document: {$document->title}");

        Storage::disk('local')->delete($document->file_path);
        $document->delete();

        return response()->json(['message' => 'Document deleted']);
    }
}
