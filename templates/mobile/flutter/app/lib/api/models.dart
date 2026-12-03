/// API models. A single file for as long as it holds up: split by domain
/// once a project passes ~300 lines of models.
library;

/// The signed-in account's profile (payload of GET /me).
/// Each project extends this model to match its API contract.
class Me {
  const Me({required this.id, required this.name});

  final String id;
  final String name;

  factory Me.fromJson(Map<String, dynamic> json) => Me(
    id: json['id'].toString(),
    name: (json['name'] ?? '') as String,
  );
}
