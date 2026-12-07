import 'package:mangayomi/eval/model/filter.dart';

FilterList manaFilterList(Object? form, Object? sortOptions) {
  final sections = form is Map ? _maps(form['sections']) : const <Map>[];
  final sort = _maps(sortOptions).where(_isOption).toList();
  final defaultSort = sort.indexWhere((item) => item['isDefault'] == true);
  final selected = defaultSort < 0 ? 0 : defaultSort;
  return FilterList([
    if (sort.isNotEmpty)
      SortFilter(
        'manaSort',
        'Sort',
        SortState(selected, sort[selected]['defaultAscending'] == true, null),
        sort.map(_option).toList(),
        null,
      ),
    for (final section in sections) ...[
      for (final field in [
        ..._maps(section['children']),
        if (section['field'] case final Map field) field,
      ])
        ?_filter(field),
    ],
  ]);
}

Object? _filter(Map field) {
  if (field case {'id': final String id, 'title': final String title}) {
    final options = _maps(field['options'])
        .where(_isOption)
        .map(_option)
        .toList();
    return switch (field['type']) {
      0 => CheckBoxFilter(id, title, id, null),
      1 when options.isNotEmpty => SelectFilter(id, title, 0, [
        SelectFilterOption('Any', '', null),
        ...options,
      ], null),
      2 when options.isNotEmpty => GroupFilter(id, title, [
        for (final option in options)
          CheckBoxFilter(null, option.name, option.value, null),
      ], null),
      3 when options.isNotEmpty => GroupFilter(id, title, [
        for (final option in options)
          TriStateFilter(null, option.name, option.value, null),
      ], null),
      4 => TextFilter(id, title, null),
      _ => null,
    };
  }
  return null;
}

Map<String, Object?> manaSearchRequest(
  String query,
  int page,
  List<dynamic> filters,
) {
  final values = <String, Object>{};
  Map<String, Object>? sort;
  for (final filter in filters) {
    switch (filter) {
      case SortFilter(state: final state, values: final options)
          when state.index >= 0 && state.index < options.length:
        final option = options[state.index] as SelectFilterOption;
        sort = {'id': option.value, 'ascending': state.ascending};
      case CheckBoxFilter(type: final String id, state: final checked):
        values[id] = checked;
      case TextFilter(type: final String id, state: final text)
          when text.isNotEmpty:
        values[id] = text;
      case SelectFilter(
            type: final String id,
            state: final index,
            values: final options,
          )
          when index > 0 && index < options.length:
        values[id] = (options[index] as SelectFilterOption).value;
      case GroupFilter(type: final String id, state: final items):
        final selected = items.whereType<CheckBoxFilter>().where(
          (item) => item.state,
        );
        if (selected.isNotEmpty) {
          values[id] = selected.map((item) => item.value).toList();
        }
        final triState = items.whereType<TriStateFilter>();
        final included = [
          for (final item in triState)
            if (item.state == 1) item.value,
        ];
        final excluded = [
          for (final item in triState)
            if (item.state == 2) item.value,
        ];
        if (included.isNotEmpty || excluded.isNotEmpty) {
          values[id] = {'included': included, 'excluded': excluded};
        }
    }
  }
  return {
    'query': query,
    'page': page,
    'sort': ?sort,
    if (values.isNotEmpty) 'filters': values,
  };
}

Iterable<Map> _maps(Object? value) =>
    value is List ? value.whereType<Map>() : const [];
bool _isOption(Map item) => item['title'] is String && item['id'] is String;
SelectFilterOption _option(Map item) =>
    SelectFilterOption(item['title'] as String, item['id'] as String, null);
