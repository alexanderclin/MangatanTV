import 'package:isar_community/isar.dart';
import 'package:mangayomi/models/category.dart';
import 'package:mangayomi/models/chapter.dart';
import 'package:mangayomi/models/history.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/models/source.dart';
import 'package:mangayomi/models/track.dart';
import 'package:mangayomi/modules/more/data_and_storage/providers/proto/BackupMihon.pb.dart';
import 'package:mangayomi/repositories/db_write_queue.dart';
import 'package:mangayomi/services/sync/chimahon_media_sync_selection.dart';
import 'package:mangayomi/services/sync/chimahon_sync_codec.dart';
import 'package:mangayomi/services/sync/chimahon_sync_importer.dart';
import 'package:mangayomi/services/sync/cross_device_sync_engine.dart';
import 'package:mangayomi/services/sync/cross_device_sync_storage.dart';
import 'package:mangayomi/services/sync/mihon_backup_exporter.dart';

/// Transfers Mangayomi extension library data through its own Drive file.
/// The normal Chimahon payload keeps its existing Android source namespace.
class MangatanExtensionLibrarySync {
  const MangatanExtensionLibrarySync({
    required this.database,
    required this.storage,
    required this.selection,
    this.preUpload,
  });

  final Isar database;
  final CrossDeviceSyncStorage storage;
  final ChimahonMediaSyncSelection Function() selection;
  final SyncPreUploadHook? preUpload;

  Future<void> synchronize({required bool uploadOnly}) async {
    final initial = _export();
    if (initial.backupManga.isEmpty && initial.backupAnime.isEmpty) {
      if (uploadOnly || await storage.download() == null) return;
    }
    final engine = CrossDeviceSyncEngine(
      storage: storage,
      exportLocal: () async => _export(),
      importMerged: _import,
      preUpload: preUpload,
    );
    for (var attempt = 0; attempt < 2; attempt++) {
      final result = uploadOnly
          ? await engine.uploadPreservingRemote()
          : await engine.synchronize();
      if (!result.requiresRetry) return;
    }
    throw const SyncLocalDataChangedException(
      'Local extension library changed during sync; try syncing again',
    );
  }

  Future<BackupMihon?> downloadPreview() async {
    final snapshot = await storage.download();
    return snapshot == null
        ? null
        : const ChimahonSyncCodec().decode(snapshot.bytes).backup;
  }

  /// Apply only explicit remote records, including removal clocks. The absence
  /// of an extension-library file or entry carries no deletion authority.
  Future<void> applyDownload(
    BackupMihon backup,
    ChimahonMediaSyncSelection downloadSelection,
  ) => _import(_selectMedia(backup.deepCopy(), downloadSelection));

  BackupMihon _export() => _selectMedia(
    const MihonBackupExporter(mangatanExtensionsOnly: true).export(
      mangas: database.mangas.where().findAllSync(),
      categories: database.categorys.where().findAllSync(),
      chapters: database.chapters.where().findAllSync(),
      histories: database.historys.where().findAllSync(),
      sources: database.sources.where().findAllSync(),
      tracks: database.tracks.where().findAllSync(),
      epubBookProgress: const [],
    ),
    selection(),
  );

  BackupMihon _selectMedia(
    BackupMihon backup,
    ChimahonMediaSyncSelection selected,
  ) {
    if (!selected.manga) {
      backup.backupManga.clear();
      backup.backupSources.clear();
      backup.backupCategories.clear();
    }
    if (!selected.anime) {
      backup.backupAnime.clear();
      backup.backupAnimeSources.clear();
      backup.backupAnimeCategories.clear();
    }
    return backup;
  }

  Future<void> _import(BackupMihon backup) async {
    await dbWriteQueue.run(
      () =>
          const ChimahonSyncImporter(mangatanExtensionsOnly: true)
              .apply(database: database, backup: backup),
    );
  }
}
