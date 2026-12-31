// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'mobile_contracts.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$SafeBoundaryErrorResponse {

@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) CanonicalErrorCode get errorCode; String get message; int get statusCode; bool get retryable; String? get requestId; String? get traceId;
/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SafeBoundaryErrorResponseCopyWith<SafeBoundaryErrorResponse> get copyWith => _$SafeBoundaryErrorResponseCopyWithImpl<SafeBoundaryErrorResponse>(this as SafeBoundaryErrorResponse, _$identity);

  /// Serializes this SafeBoundaryErrorResponse to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as SafeBoundaryErrorResponse;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SafeBoundaryErrorResponse&&(identical(other.errorCode, _this.errorCode) || other.errorCode == _this.errorCode)&&(identical(other.message, _this.message) || other.message == _this.message)&&(identical(other.statusCode, _this.statusCode) || other.statusCode == _this.statusCode)&&(identical(other.retryable, _this.retryable) || other.retryable == _this.retryable)&&(identical(other.requestId, _this.requestId) || other.requestId == _this.requestId)&&(identical(other.traceId, _this.traceId) || other.traceId == _this.traceId));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as SafeBoundaryErrorResponse;
  return Object.hash(runtimeType,_this.errorCode,_this.message,_this.statusCode,_this.retryable,_this.requestId,_this.traceId);
}

@override
String toString() {
  final _this = this as SafeBoundaryErrorResponse;
  return 'SafeBoundaryErrorResponse(errorCode: ${_this.errorCode}, message: ${_this.message}, statusCode: ${_this.statusCode}, retryable: ${_this.retryable}, requestId: ${_this.requestId}, traceId: ${_this.traceId})';
}


}

/// @nodoc
abstract mixin class $SafeBoundaryErrorResponseCopyWith<$Res>  {
  factory $SafeBoundaryErrorResponseCopyWith(SafeBoundaryErrorResponse value, $Res Function(SafeBoundaryErrorResponse) _then) = _$SafeBoundaryErrorResponseCopyWithImpl;
@useResult
$Res call({
@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) CanonicalErrorCode errorCode, String message, int statusCode, bool retryable, String? requestId, String? traceId
});




}
/// @nodoc
class _$SafeBoundaryErrorResponseCopyWithImpl<$Res>
    implements $SafeBoundaryErrorResponseCopyWith<$Res> {
  _$SafeBoundaryErrorResponseCopyWithImpl(this._self, this._then);

  final SafeBoundaryErrorResponse _self;
  final $Res Function(SafeBoundaryErrorResponse) _then;

/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? errorCode = null,Object? message = null,Object? statusCode = null,Object? retryable = null,Object? requestId = freezed,Object? traceId = freezed,}) {
  return _then(SafeBoundaryErrorResponse(
errorCode: null == errorCode ? _self.errorCode : errorCode // ignore: cast_nullable_to_non_nullable
as CanonicalErrorCode,message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,retryable: null == retryable ? _self.retryable : retryable // ignore: cast_nullable_to_non_nullable
as bool,requestId: freezed == requestId ? _self.requestId : requestId // ignore: cast_nullable_to_non_nullable
as String?,traceId: freezed == traceId ? _self.traceId : traceId // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [SafeBoundaryErrorResponse].
extension SafeBoundaryErrorResponsePatterns on SafeBoundaryErrorResponse {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SafeBoundaryErrorResponse value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SafeBoundaryErrorResponse value)  $default,){
final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SafeBoundaryErrorResponse value)?  $default,){
final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown)  CanonicalErrorCode errorCode,  String message,  int statusCode,  bool retryable,  String? requestId,  String? traceId)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that.errorCode,_that.message,_that.statusCode,_that.retryable,_that.requestId,_that.traceId);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown)  CanonicalErrorCode errorCode,  String message,  int statusCode,  bool retryable,  String? requestId,  String? traceId)  $default,) {final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse():
return $default(_that.errorCode,_that.message,_that.statusCode,_that.retryable,_that.requestId,_that.traceId);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown)  CanonicalErrorCode errorCode,  String message,  int statusCode,  bool retryable,  String? requestId,  String? traceId)?  $default,) {final _that = this;
switch (_that) {
case _SafeBoundaryErrorResponse() when $default != null:
return $default(_that.errorCode,_that.message,_that.statusCode,_that.retryable,_that.requestId,_that.traceId);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _SafeBoundaryErrorResponse implements SafeBoundaryErrorResponse {
  const _SafeBoundaryErrorResponse({@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) required this.errorCode, required this.message, required this.statusCode, required this.retryable, this.requestId, this.traceId});
  factory _SafeBoundaryErrorResponse.fromJson(Map<String, dynamic> json) => _$SafeBoundaryErrorResponseFromJson(json);

@override@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) final  CanonicalErrorCode errorCode;
@override final  String message;
@override final  int statusCode;
@override final  bool retryable;
@override final  String? requestId;
@override final  String? traceId;

/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SafeBoundaryErrorResponseCopyWith<_SafeBoundaryErrorResponse> get copyWith => __$SafeBoundaryErrorResponseCopyWithImpl<_SafeBoundaryErrorResponse>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$SafeBoundaryErrorResponseToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SafeBoundaryErrorResponse&&(identical(other.errorCode, errorCode) || other.errorCode == errorCode)&&(identical(other.message, message) || other.message == message)&&(identical(other.statusCode, statusCode) || other.statusCode == statusCode)&&(identical(other.retryable, retryable) || other.retryable == retryable)&&(identical(other.requestId, requestId) || other.requestId == requestId)&&(identical(other.traceId, traceId) || other.traceId == traceId));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,errorCode,message,statusCode,retryable,requestId,traceId);
}

@override
String toString() {
    return 'SafeBoundaryErrorResponse(errorCode: $errorCode, message: $message, statusCode: $statusCode, retryable: $retryable, requestId: $requestId, traceId: $traceId)';
}


}

/// @nodoc
abstract mixin class _$SafeBoundaryErrorResponseCopyWith<$Res> implements $SafeBoundaryErrorResponseCopyWith<$Res> {
  factory _$SafeBoundaryErrorResponseCopyWith(_SafeBoundaryErrorResponse value, $Res Function(_SafeBoundaryErrorResponse) _then) = __$SafeBoundaryErrorResponseCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(unknownEnumValue: CanonicalErrorCode.unknown) CanonicalErrorCode errorCode, String message, int statusCode, bool retryable, String? requestId, String? traceId
});




}
/// @nodoc
class __$SafeBoundaryErrorResponseCopyWithImpl<$Res>
    implements _$SafeBoundaryErrorResponseCopyWith<$Res> {
  __$SafeBoundaryErrorResponseCopyWithImpl(this._self, this._then);

  final _SafeBoundaryErrorResponse _self;
  final $Res Function(_SafeBoundaryErrorResponse) _then;

/// Create a copy of SafeBoundaryErrorResponse
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? errorCode = null,Object? message = null,Object? statusCode = null,Object? retryable = null,Object? requestId = freezed,Object? traceId = freezed,}) {
  return _then(_SafeBoundaryErrorResponse(
errorCode: null == errorCode ? _self.errorCode : errorCode // ignore: cast_nullable_to_non_nullable
as CanonicalErrorCode,message: null == message ? _self.message : message // ignore: cast_nullable_to_non_nullable
as String,statusCode: null == statusCode ? _self.statusCode : statusCode // ignore: cast_nullable_to_non_nullable
as int,retryable: null == retryable ? _self.retryable : retryable // ignore: cast_nullable_to_non_nullable
as bool,requestId: freezed == requestId ? _self.requestId : requestId // ignore: cast_nullable_to_non_nullable
as String?,traceId: freezed == traceId ? _self.traceId : traceId // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$AdaptiveFormField {

 String get fieldId;@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) AdaptiveFormFieldType get type; String get label; bool get required; List<String>? get options; int? get minLength; int? get maxLength; num? get min; num? get max; bool? get skippable; String? get factKey;
/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AdaptiveFormFieldCopyWith<AdaptiveFormField> get copyWith => _$AdaptiveFormFieldCopyWithImpl<AdaptiveFormField>(this as AdaptiveFormField, _$identity);

  /// Serializes this AdaptiveFormField to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AdaptiveFormField;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AdaptiveFormField&&(identical(other.fieldId, _this.fieldId) || other.fieldId == _this.fieldId)&&(identical(other.type, _this.type) || other.type == _this.type)&&(identical(other.label, _this.label) || other.label == _this.label)&&(identical(other.required, _this.required) || other.required == _this.required)&&const DeepCollectionEquality().equals(other.options, _this.options)&&(identical(other.minLength, _this.minLength) || other.minLength == _this.minLength)&&(identical(other.maxLength, _this.maxLength) || other.maxLength == _this.maxLength)&&(identical(other.min, _this.min) || other.min == _this.min)&&(identical(other.max, _this.max) || other.max == _this.max)&&(identical(other.skippable, _this.skippable) || other.skippable == _this.skippable)&&(identical(other.factKey, _this.factKey) || other.factKey == _this.factKey));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AdaptiveFormField;
  return Object.hash(runtimeType,_this.fieldId,_this.type,_this.label,_this.required,const DeepCollectionEquality().hash(_this.options),_this.minLength,_this.maxLength,_this.min,_this.max,_this.skippable,_this.factKey);
}

@override
String toString() {
  final _this = this as AdaptiveFormField;
  return 'AdaptiveFormField(fieldId: ${_this.fieldId}, type: ${_this.type}, label: ${_this.label}, required: ${_this.required}, options: ${_this.options}, minLength: ${_this.minLength}, maxLength: ${_this.maxLength}, min: ${_this.min}, max: ${_this.max}, skippable: ${_this.skippable}, factKey: ${_this.factKey})';
}


}

/// @nodoc
abstract mixin class $AdaptiveFormFieldCopyWith<$Res>  {
  factory $AdaptiveFormFieldCopyWith(AdaptiveFormField value, $Res Function(AdaptiveFormField) _then) = _$AdaptiveFormFieldCopyWithImpl;
@useResult
$Res call({
 String fieldId,@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) AdaptiveFormFieldType type, String label, bool required, List<String>? options, int? minLength, int? maxLength, num? min, num? max, bool? skippable, String? factKey
});




}
/// @nodoc
class _$AdaptiveFormFieldCopyWithImpl<$Res>
    implements $AdaptiveFormFieldCopyWith<$Res> {
  _$AdaptiveFormFieldCopyWithImpl(this._self, this._then);

  final AdaptiveFormField _self;
  final $Res Function(AdaptiveFormField) _then;

/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? fieldId = null,Object? type = null,Object? label = null,Object? required = null,Object? options = freezed,Object? minLength = freezed,Object? maxLength = freezed,Object? min = freezed,Object? max = freezed,Object? skippable = freezed,Object? factKey = freezed,}) {
  return _then(AdaptiveFormField(
fieldId: null == fieldId ? _self.fieldId : fieldId // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as AdaptiveFormFieldType,label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,required: null == required ? _self.required : required // ignore: cast_nullable_to_non_nullable
as bool,options: freezed == options ? _self.options : options // ignore: cast_nullable_to_non_nullable
as List<String>?,minLength: freezed == minLength ? _self.minLength : minLength // ignore: cast_nullable_to_non_nullable
as int?,maxLength: freezed == maxLength ? _self.maxLength : maxLength // ignore: cast_nullable_to_non_nullable
as int?,min: freezed == min ? _self.min : min // ignore: cast_nullable_to_non_nullable
as num?,max: freezed == max ? _self.max : max // ignore: cast_nullable_to_non_nullable
as num?,skippable: freezed == skippable ? _self.skippable : skippable // ignore: cast_nullable_to_non_nullable
as bool?,factKey: freezed == factKey ? _self.factKey : factKey // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [AdaptiveFormField].
extension AdaptiveFormFieldPatterns on AdaptiveFormField {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AdaptiveFormField value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AdaptiveFormField value)  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormField():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AdaptiveFormField value)?  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown)  AdaptiveFormFieldType type,  String label,  bool required,  List<String>? options,  int? minLength,  int? maxLength,  num? min,  num? max,  bool? skippable,  String? factKey)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that.fieldId,_that.type,_that.label,_that.required,_that.options,_that.minLength,_that.maxLength,_that.min,_that.max,_that.skippable,_that.factKey);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown)  AdaptiveFormFieldType type,  String label,  bool required,  List<String>? options,  int? minLength,  int? maxLength,  num? min,  num? max,  bool? skippable,  String? factKey)  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormField():
return $default(_that.fieldId,_that.type,_that.label,_that.required,_that.options,_that.minLength,_that.maxLength,_that.min,_that.max,_that.skippable,_that.factKey);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown)  AdaptiveFormFieldType type,  String label,  bool required,  List<String>? options,  int? minLength,  int? maxLength,  num? min,  num? max,  bool? skippable,  String? factKey)?  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormField() when $default != null:
return $default(_that.fieldId,_that.type,_that.label,_that.required,_that.options,_that.minLength,_that.maxLength,_that.min,_that.max,_that.skippable,_that.factKey);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AdaptiveFormField implements AdaptiveFormField {
  const _AdaptiveFormField({required this.fieldId, @JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) required this.type, required this.label, required this.required,  List<String>? options, this.minLength, this.maxLength, this.min, this.max, this.skippable, this.factKey}): _options = options;
  factory _AdaptiveFormField.fromJson(Map<String, dynamic> json) => _$AdaptiveFormFieldFromJson(json);

@override final  String fieldId;
@override@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) final  AdaptiveFormFieldType type;
@override final  String label;
@override final  bool required;
 final  List<String>? _options;
@override List<String>? get options {
  final value = _options;
  if (value == null) return null;
  if (_options is EqualUnmodifiableListView) return _options;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}

@override final  int? minLength;
@override final  int? maxLength;
@override final  num? min;
@override final  num? max;
@override final  bool? skippable;
@override final  String? factKey;

/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AdaptiveFormFieldCopyWith<_AdaptiveFormField> get copyWith => __$AdaptiveFormFieldCopyWithImpl<_AdaptiveFormField>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AdaptiveFormFieldToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AdaptiveFormField&&(identical(other.fieldId, fieldId) || other.fieldId == fieldId)&&(identical(other.type, type) || other.type == type)&&(identical(other.label, label) || other.label == label)&&(identical(other.required, required) || other.required == required)&&const DeepCollectionEquality().equals(other.options, _options)&&(identical(other.minLength, minLength) || other.minLength == minLength)&&(identical(other.maxLength, maxLength) || other.maxLength == maxLength)&&(identical(other.min, min) || other.min == min)&&(identical(other.max, max) || other.max == max)&&(identical(other.skippable, skippable) || other.skippable == skippable)&&(identical(other.factKey, factKey) || other.factKey == factKey));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,fieldId,type,label,required,const DeepCollectionEquality().hash(_options),minLength,maxLength,min,max,skippable,factKey);
}

@override
String toString() {
    return 'AdaptiveFormField(fieldId: $fieldId, type: $type, label: $label, required: $required, options: $options, minLength: $minLength, maxLength: $maxLength, min: $min, max: $max, skippable: $skippable, factKey: $factKey)';
}


}

/// @nodoc
abstract mixin class _$AdaptiveFormFieldCopyWith<$Res> implements $AdaptiveFormFieldCopyWith<$Res> {
  factory _$AdaptiveFormFieldCopyWith(_AdaptiveFormField value, $Res Function(_AdaptiveFormField) _then) = __$AdaptiveFormFieldCopyWithImpl;
@override @useResult
$Res call({
 String fieldId,@JsonKey(unknownEnumValue: AdaptiveFormFieldType.unknown) AdaptiveFormFieldType type, String label, bool required, List<String>? options, int? minLength, int? maxLength, num? min, num? max, bool? skippable, String? factKey
});




}
/// @nodoc
class __$AdaptiveFormFieldCopyWithImpl<$Res>
    implements _$AdaptiveFormFieldCopyWith<$Res> {
  __$AdaptiveFormFieldCopyWithImpl(this._self, this._then);

  final _AdaptiveFormField _self;
  final $Res Function(_AdaptiveFormField) _then;

/// Create a copy of AdaptiveFormField
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? fieldId = null,Object? type = null,Object? label = null,Object? required = null,Object? options = freezed,Object? minLength = freezed,Object? maxLength = freezed,Object? min = freezed,Object? max = freezed,Object? skippable = freezed,Object? factKey = freezed,}) {
  return _then(_AdaptiveFormField(
fieldId: null == fieldId ? _self.fieldId : fieldId // ignore: cast_nullable_to_non_nullable
as String,type: null == type ? _self.type : type // ignore: cast_nullable_to_non_nullable
as AdaptiveFormFieldType,label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,required: null == required ? _self.required : required // ignore: cast_nullable_to_non_nullable
as bool,options: freezed == options ? _self._options : options // ignore: cast_nullable_to_non_nullable
as List<String>?,minLength: freezed == minLength ? _self.minLength : minLength // ignore: cast_nullable_to_non_nullable
as int?,maxLength: freezed == maxLength ? _self.maxLength : maxLength // ignore: cast_nullable_to_non_nullable
as int?,min: freezed == min ? _self.min : min // ignore: cast_nullable_to_non_nullable
as num?,max: freezed == max ? _self.max : max // ignore: cast_nullable_to_non_nullable
as num?,skippable: freezed == skippable ? _self.skippable : skippable // ignore: cast_nullable_to_non_nullable
as bool?,factKey: freezed == factKey ? _self.factKey : factKey // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$AdaptiveFormSchema {

 String get schemaVersion; String get formId; int get revision; String get title; List<AdaptiveFormField> get fields;
/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AdaptiveFormSchemaCopyWith<AdaptiveFormSchema> get copyWith => _$AdaptiveFormSchemaCopyWithImpl<AdaptiveFormSchema>(this as AdaptiveFormSchema, _$identity);

  /// Serializes this AdaptiveFormSchema to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AdaptiveFormSchema;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AdaptiveFormSchema&&(identical(other.schemaVersion, _this.schemaVersion) || other.schemaVersion == _this.schemaVersion)&&(identical(other.formId, _this.formId) || other.formId == _this.formId)&&(identical(other.revision, _this.revision) || other.revision == _this.revision)&&(identical(other.title, _this.title) || other.title == _this.title)&&const DeepCollectionEquality().equals(other.fields, _this.fields));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AdaptiveFormSchema;
  return Object.hash(runtimeType,_this.schemaVersion,_this.formId,_this.revision,_this.title,const DeepCollectionEquality().hash(_this.fields));
}

@override
String toString() {
  final _this = this as AdaptiveFormSchema;
  return 'AdaptiveFormSchema(schemaVersion: ${_this.schemaVersion}, formId: ${_this.formId}, revision: ${_this.revision}, title: ${_this.title}, fields: ${_this.fields})';
}


}

/// @nodoc
abstract mixin class $AdaptiveFormSchemaCopyWith<$Res>  {
  factory $AdaptiveFormSchemaCopyWith(AdaptiveFormSchema value, $Res Function(AdaptiveFormSchema) _then) = _$AdaptiveFormSchemaCopyWithImpl;
@useResult
$Res call({
 String schemaVersion, String formId, int revision, String title, List<AdaptiveFormField> fields
});




}
/// @nodoc
class _$AdaptiveFormSchemaCopyWithImpl<$Res>
    implements $AdaptiveFormSchemaCopyWith<$Res> {
  _$AdaptiveFormSchemaCopyWithImpl(this._self, this._then);

  final AdaptiveFormSchema _self;
  final $Res Function(AdaptiveFormSchema) _then;

/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? schemaVersion = null,Object? formId = null,Object? revision = null,Object? title = null,Object? fields = null,}) {
  return _then(AdaptiveFormSchema(
schemaVersion: null == schemaVersion ? _self.schemaVersion : schemaVersion // ignore: cast_nullable_to_non_nullable
as String,formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,fields: null == fields ? _self.fields : fields // ignore: cast_nullable_to_non_nullable
as List<AdaptiveFormField>,
  ));
}

}


/// Adds pattern-matching-related methods to [AdaptiveFormSchema].
extension AdaptiveFormSchemaPatterns on AdaptiveFormSchema {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AdaptiveFormSchema value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AdaptiveFormSchema value)  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSchema():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AdaptiveFormSchema value)?  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String schemaVersion,  String formId,  int revision,  String title,  List<AdaptiveFormField> fields)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that.schemaVersion,_that.formId,_that.revision,_that.title,_that.fields);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String schemaVersion,  String formId,  int revision,  String title,  List<AdaptiveFormField> fields)  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSchema():
return $default(_that.schemaVersion,_that.formId,_that.revision,_that.title,_that.fields);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String schemaVersion,  String formId,  int revision,  String title,  List<AdaptiveFormField> fields)?  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSchema() when $default != null:
return $default(_that.schemaVersion,_that.formId,_that.revision,_that.title,_that.fields);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AdaptiveFormSchema implements AdaptiveFormSchema {
  const _AdaptiveFormSchema({required this.schemaVersion, required this.formId, required this.revision, required this.title, required  List<AdaptiveFormField> fields}): _fields = fields;
  factory _AdaptiveFormSchema.fromJson(Map<String, dynamic> json) => _$AdaptiveFormSchemaFromJson(json);

@override final  String schemaVersion;
@override final  String formId;
@override final  int revision;
@override final  String title;
 final  List<AdaptiveFormField> _fields;
@override List<AdaptiveFormField> get fields {
  if (_fields is EqualUnmodifiableListView) return _fields;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_fields);
}


/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AdaptiveFormSchemaCopyWith<_AdaptiveFormSchema> get copyWith => __$AdaptiveFormSchemaCopyWithImpl<_AdaptiveFormSchema>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AdaptiveFormSchemaToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AdaptiveFormSchema&&(identical(other.schemaVersion, schemaVersion) || other.schemaVersion == schemaVersion)&&(identical(other.formId, formId) || other.formId == formId)&&(identical(other.revision, revision) || other.revision == revision)&&(identical(other.title, title) || other.title == title)&&const DeepCollectionEquality().equals(other.fields, _fields));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,schemaVersion,formId,revision,title,const DeepCollectionEquality().hash(_fields));
}

@override
String toString() {
    return 'AdaptiveFormSchema(schemaVersion: $schemaVersion, formId: $formId, revision: $revision, title: $title, fields: $fields)';
}


}

/// @nodoc
abstract mixin class _$AdaptiveFormSchemaCopyWith<$Res> implements $AdaptiveFormSchemaCopyWith<$Res> {
  factory _$AdaptiveFormSchemaCopyWith(_AdaptiveFormSchema value, $Res Function(_AdaptiveFormSchema) _then) = __$AdaptiveFormSchemaCopyWithImpl;
@override @useResult
$Res call({
 String schemaVersion, String formId, int revision, String title, List<AdaptiveFormField> fields
});




}
/// @nodoc
class __$AdaptiveFormSchemaCopyWithImpl<$Res>
    implements _$AdaptiveFormSchemaCopyWith<$Res> {
  __$AdaptiveFormSchemaCopyWithImpl(this._self, this._then);

  final _AdaptiveFormSchema _self;
  final $Res Function(_AdaptiveFormSchema) _then;

/// Create a copy of AdaptiveFormSchema
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? schemaVersion = null,Object? formId = null,Object? revision = null,Object? title = null,Object? fields = null,}) {
  return _then(_AdaptiveFormSchema(
schemaVersion: null == schemaVersion ? _self.schemaVersion : schemaVersion // ignore: cast_nullable_to_non_nullable
as String,formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,fields: null == fields ? _self._fields : fields // ignore: cast_nullable_to_non_nullable
as List<AdaptiveFormField>,
  ));
}


}


/// @nodoc
mixin _$AdaptiveFormSubmission {

 String get formId; int get expectedRevision; int get expectedProfileVersion; int? get expectedApprovalVersion; int? get expectedConsentVersion; AdaptiveFormAction get action; Map<String, dynamic> get answers; List<String> get skippedFieldIds;
/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AdaptiveFormSubmissionCopyWith<AdaptiveFormSubmission> get copyWith => _$AdaptiveFormSubmissionCopyWithImpl<AdaptiveFormSubmission>(this as AdaptiveFormSubmission, _$identity);

  /// Serializes this AdaptiveFormSubmission to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AdaptiveFormSubmission;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AdaptiveFormSubmission&&(identical(other.formId, _this.formId) || other.formId == _this.formId)&&(identical(other.expectedRevision, _this.expectedRevision) || other.expectedRevision == _this.expectedRevision)&&(identical(other.expectedProfileVersion, _this.expectedProfileVersion) || other.expectedProfileVersion == _this.expectedProfileVersion)&&(identical(other.expectedApprovalVersion, _this.expectedApprovalVersion) || other.expectedApprovalVersion == _this.expectedApprovalVersion)&&(identical(other.expectedConsentVersion, _this.expectedConsentVersion) || other.expectedConsentVersion == _this.expectedConsentVersion)&&(identical(other.action, _this.action) || other.action == _this.action)&&const DeepCollectionEquality().equals(other.answers, _this.answers)&&const DeepCollectionEquality().equals(other.skippedFieldIds, _this.skippedFieldIds));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AdaptiveFormSubmission;
  return Object.hash(runtimeType,_this.formId,_this.expectedRevision,_this.expectedProfileVersion,_this.expectedApprovalVersion,_this.expectedConsentVersion,_this.action,const DeepCollectionEquality().hash(_this.answers),const DeepCollectionEquality().hash(_this.skippedFieldIds));
}

@override
String toString() {
  final _this = this as AdaptiveFormSubmission;
  return 'AdaptiveFormSubmission(formId: ${_this.formId}, expectedRevision: ${_this.expectedRevision}, expectedProfileVersion: ${_this.expectedProfileVersion}, expectedApprovalVersion: ${_this.expectedApprovalVersion}, expectedConsentVersion: ${_this.expectedConsentVersion}, action: ${_this.action}, answers: ${_this.answers}, skippedFieldIds: ${_this.skippedFieldIds})';
}


}

/// @nodoc
abstract mixin class $AdaptiveFormSubmissionCopyWith<$Res>  {
  factory $AdaptiveFormSubmissionCopyWith(AdaptiveFormSubmission value, $Res Function(AdaptiveFormSubmission) _then) = _$AdaptiveFormSubmissionCopyWithImpl;
@useResult
$Res call({
 String formId, int expectedRevision, int expectedProfileVersion, int? expectedApprovalVersion, int? expectedConsentVersion, AdaptiveFormAction action, Map<String, dynamic> answers, List<String> skippedFieldIds
});




}
/// @nodoc
class _$AdaptiveFormSubmissionCopyWithImpl<$Res>
    implements $AdaptiveFormSubmissionCopyWith<$Res> {
  _$AdaptiveFormSubmissionCopyWithImpl(this._self, this._then);

  final AdaptiveFormSubmission _self;
  final $Res Function(AdaptiveFormSubmission) _then;

/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? formId = null,Object? expectedRevision = null,Object? expectedProfileVersion = null,Object? expectedApprovalVersion = freezed,Object? expectedConsentVersion = freezed,Object? action = null,Object? answers = null,Object? skippedFieldIds = null,}) {
  return _then(AdaptiveFormSubmission(
formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,expectedRevision: null == expectedRevision ? _self.expectedRevision : expectedRevision // ignore: cast_nullable_to_non_nullable
as int,expectedProfileVersion: null == expectedProfileVersion ? _self.expectedProfileVersion : expectedProfileVersion // ignore: cast_nullable_to_non_nullable
as int,expectedApprovalVersion: freezed == expectedApprovalVersion ? _self.expectedApprovalVersion : expectedApprovalVersion // ignore: cast_nullable_to_non_nullable
as int?,expectedConsentVersion: freezed == expectedConsentVersion ? _self.expectedConsentVersion : expectedConsentVersion // ignore: cast_nullable_to_non_nullable
as int?,action: null == action ? _self.action : action // ignore: cast_nullable_to_non_nullable
as AdaptiveFormAction,answers: null == answers ? _self.answers : answers // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,skippedFieldIds: null == skippedFieldIds ? _self.skippedFieldIds : skippedFieldIds // ignore: cast_nullable_to_non_nullable
as List<String>,
  ));
}

}


/// Adds pattern-matching-related methods to [AdaptiveFormSubmission].
extension AdaptiveFormSubmissionPatterns on AdaptiveFormSubmission {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AdaptiveFormSubmission value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AdaptiveFormSubmission value)  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSubmission():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AdaptiveFormSubmission value)?  $default,){
final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String formId,  int expectedRevision,  int expectedProfileVersion,  int? expectedApprovalVersion,  int? expectedConsentVersion,  AdaptiveFormAction action,  Map<String, dynamic> answers,  List<String> skippedFieldIds)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that.formId,_that.expectedRevision,_that.expectedProfileVersion,_that.expectedApprovalVersion,_that.expectedConsentVersion,_that.action,_that.answers,_that.skippedFieldIds);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String formId,  int expectedRevision,  int expectedProfileVersion,  int? expectedApprovalVersion,  int? expectedConsentVersion,  AdaptiveFormAction action,  Map<String, dynamic> answers,  List<String> skippedFieldIds)  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSubmission():
return $default(_that.formId,_that.expectedRevision,_that.expectedProfileVersion,_that.expectedApprovalVersion,_that.expectedConsentVersion,_that.action,_that.answers,_that.skippedFieldIds);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String formId,  int expectedRevision,  int expectedProfileVersion,  int? expectedApprovalVersion,  int? expectedConsentVersion,  AdaptiveFormAction action,  Map<String, dynamic> answers,  List<String> skippedFieldIds)?  $default,) {final _that = this;
switch (_that) {
case _AdaptiveFormSubmission() when $default != null:
return $default(_that.formId,_that.expectedRevision,_that.expectedProfileVersion,_that.expectedApprovalVersion,_that.expectedConsentVersion,_that.action,_that.answers,_that.skippedFieldIds);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AdaptiveFormSubmission implements AdaptiveFormSubmission {
  const _AdaptiveFormSubmission({required this.formId, required this.expectedRevision, required this.expectedProfileVersion, this.expectedApprovalVersion, this.expectedConsentVersion, required this.action,  Map<String, dynamic> answers = const <String, dynamic>{},  List<String> skippedFieldIds = const <String>[]}): _answers = answers,_skippedFieldIds = skippedFieldIds;
  factory _AdaptiveFormSubmission.fromJson(Map<String, dynamic> json) => _$AdaptiveFormSubmissionFromJson(json);

@override final  String formId;
@override final  int expectedRevision;
@override final  int expectedProfileVersion;
@override final  int? expectedApprovalVersion;
@override final  int? expectedConsentVersion;
@override final  AdaptiveFormAction action;
 final  Map<String, dynamic> _answers;
@override@JsonKey() Map<String, dynamic> get answers {
  if (_answers is EqualUnmodifiableMapView) return _answers;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableMapView(_answers);
}

 final  List<String> _skippedFieldIds;
@override@JsonKey() List<String> get skippedFieldIds {
  if (_skippedFieldIds is EqualUnmodifiableListView) return _skippedFieldIds;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_skippedFieldIds);
}


/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AdaptiveFormSubmissionCopyWith<_AdaptiveFormSubmission> get copyWith => __$AdaptiveFormSubmissionCopyWithImpl<_AdaptiveFormSubmission>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AdaptiveFormSubmissionToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AdaptiveFormSubmission&&(identical(other.formId, formId) || other.formId == formId)&&(identical(other.expectedRevision, expectedRevision) || other.expectedRevision == expectedRevision)&&(identical(other.expectedProfileVersion, expectedProfileVersion) || other.expectedProfileVersion == expectedProfileVersion)&&(identical(other.expectedApprovalVersion, expectedApprovalVersion) || other.expectedApprovalVersion == expectedApprovalVersion)&&(identical(other.expectedConsentVersion, expectedConsentVersion) || other.expectedConsentVersion == expectedConsentVersion)&&(identical(other.action, action) || other.action == action)&&const DeepCollectionEquality().equals(other.answers, _answers)&&const DeepCollectionEquality().equals(other.skippedFieldIds, _skippedFieldIds));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,formId,expectedRevision,expectedProfileVersion,expectedApprovalVersion,expectedConsentVersion,action,const DeepCollectionEquality().hash(_answers),const DeepCollectionEquality().hash(_skippedFieldIds));
}

@override
String toString() {
    return 'AdaptiveFormSubmission(formId: $formId, expectedRevision: $expectedRevision, expectedProfileVersion: $expectedProfileVersion, expectedApprovalVersion: $expectedApprovalVersion, expectedConsentVersion: $expectedConsentVersion, action: $action, answers: $answers, skippedFieldIds: $skippedFieldIds)';
}


}

/// @nodoc
abstract mixin class _$AdaptiveFormSubmissionCopyWith<$Res> implements $AdaptiveFormSubmissionCopyWith<$Res> {
  factory _$AdaptiveFormSubmissionCopyWith(_AdaptiveFormSubmission value, $Res Function(_AdaptiveFormSubmission) _then) = __$AdaptiveFormSubmissionCopyWithImpl;
@override @useResult
$Res call({
 String formId, int expectedRevision, int expectedProfileVersion, int? expectedApprovalVersion, int? expectedConsentVersion, AdaptiveFormAction action, Map<String, dynamic> answers, List<String> skippedFieldIds
});




}
/// @nodoc
class __$AdaptiveFormSubmissionCopyWithImpl<$Res>
    implements _$AdaptiveFormSubmissionCopyWith<$Res> {
  __$AdaptiveFormSubmissionCopyWithImpl(this._self, this._then);

  final _AdaptiveFormSubmission _self;
  final $Res Function(_AdaptiveFormSubmission) _then;

/// Create a copy of AdaptiveFormSubmission
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? formId = null,Object? expectedRevision = null,Object? expectedProfileVersion = null,Object? expectedApprovalVersion = freezed,Object? expectedConsentVersion = freezed,Object? action = null,Object? answers = null,Object? skippedFieldIds = null,}) {
  return _then(_AdaptiveFormSubmission(
formId: null == formId ? _self.formId : formId // ignore: cast_nullable_to_non_nullable
as String,expectedRevision: null == expectedRevision ? _self.expectedRevision : expectedRevision // ignore: cast_nullable_to_non_nullable
as int,expectedProfileVersion: null == expectedProfileVersion ? _self.expectedProfileVersion : expectedProfileVersion // ignore: cast_nullable_to_non_nullable
as int,expectedApprovalVersion: freezed == expectedApprovalVersion ? _self.expectedApprovalVersion : expectedApprovalVersion // ignore: cast_nullable_to_non_nullable
as int?,expectedConsentVersion: freezed == expectedConsentVersion ? _self.expectedConsentVersion : expectedConsentVersion // ignore: cast_nullable_to_non_nullable
as int?,action: null == action ? _self.action : action // ignore: cast_nullable_to_non_nullable
as AdaptiveFormAction,answers: null == answers ? _self._answers : answers // ignore: cast_nullable_to_non_nullable
as Map<String, dynamic>,skippedFieldIds: null == skippedFieldIds ? _self._skippedFieldIds : skippedFieldIds // ignore: cast_nullable_to_non_nullable
as List<String>,
  ));
}


}


/// @nodoc
mixin _$TaskSnapshot {

 String get taskId; String get accountId;@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) OrchestrationTaskState get state; int get revision; String? get summary; AdaptiveFormSchema? get activeForm;
/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$TaskSnapshotCopyWith<TaskSnapshot> get copyWith => _$TaskSnapshotCopyWithImpl<TaskSnapshot>(this as TaskSnapshot, _$identity);

  /// Serializes this TaskSnapshot to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as TaskSnapshot;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is TaskSnapshot&&(identical(other.taskId, _this.taskId) || other.taskId == _this.taskId)&&(identical(other.accountId, _this.accountId) || other.accountId == _this.accountId)&&(identical(other.state, _this.state) || other.state == _this.state)&&(identical(other.revision, _this.revision) || other.revision == _this.revision)&&(identical(other.summary, _this.summary) || other.summary == _this.summary)&&(identical(other.activeForm, _this.activeForm) || other.activeForm == _this.activeForm));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as TaskSnapshot;
  return Object.hash(runtimeType,_this.taskId,_this.accountId,_this.state,_this.revision,_this.summary,_this.activeForm);
}

@override
String toString() {
  final _this = this as TaskSnapshot;
  return 'TaskSnapshot(taskId: ${_this.taskId}, accountId: ${_this.accountId}, state: ${_this.state}, revision: ${_this.revision}, summary: ${_this.summary}, activeForm: ${_this.activeForm})';
}


}

/// @nodoc
abstract mixin class $TaskSnapshotCopyWith<$Res>  {
  factory $TaskSnapshotCopyWith(TaskSnapshot value, $Res Function(TaskSnapshot) _then) = _$TaskSnapshotCopyWithImpl;
@useResult
$Res call({
 String taskId, String accountId,@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) OrchestrationTaskState state, int revision, String? summary, AdaptiveFormSchema? activeForm
});


$AdaptiveFormSchemaCopyWith<$Res>? get activeForm;

}
/// @nodoc
class _$TaskSnapshotCopyWithImpl<$Res>
    implements $TaskSnapshotCopyWith<$Res> {
  _$TaskSnapshotCopyWithImpl(this._self, this._then);

  final TaskSnapshot _self;
  final $Res Function(TaskSnapshot) _then;

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? taskId = null,Object? accountId = null,Object? state = null,Object? revision = null,Object? summary = freezed,Object? activeForm = freezed,}) {
  return _then(TaskSnapshot(
taskId: null == taskId ? _self.taskId : taskId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,state: null == state ? _self.state : state // ignore: cast_nullable_to_non_nullable
as OrchestrationTaskState,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,activeForm: freezed == activeForm ? _self.activeForm : activeForm // ignore: cast_nullable_to_non_nullable
as AdaptiveFormSchema?,
  ));
}
/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AdaptiveFormSchemaCopyWith<$Res>? get activeForm {
    if (_self.activeForm == null) {
    return null;
  }

  return $AdaptiveFormSchemaCopyWith<$Res>(_self.activeForm!, (value) {
    return _then(_self.copyWith(activeForm: value));
  });
}
}


/// Adds pattern-matching-related methods to [TaskSnapshot].
extension TaskSnapshotPatterns on TaskSnapshot {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _TaskSnapshot value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _TaskSnapshot value)  $default,){
final _that = this;
switch (_that) {
case _TaskSnapshot():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _TaskSnapshot value)?  $default,){
final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String taskId,  String accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown)  OrchestrationTaskState state,  int revision,  String? summary,  AdaptiveFormSchema? activeForm)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that.taskId,_that.accountId,_that.state,_that.revision,_that.summary,_that.activeForm);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String taskId,  String accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown)  OrchestrationTaskState state,  int revision,  String? summary,  AdaptiveFormSchema? activeForm)  $default,) {final _that = this;
switch (_that) {
case _TaskSnapshot():
return $default(_that.taskId,_that.accountId,_that.state,_that.revision,_that.summary,_that.activeForm);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String taskId,  String accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown)  OrchestrationTaskState state,  int revision,  String? summary,  AdaptiveFormSchema? activeForm)?  $default,) {final _that = this;
switch (_that) {
case _TaskSnapshot() when $default != null:
return $default(_that.taskId,_that.accountId,_that.state,_that.revision,_that.summary,_that.activeForm);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _TaskSnapshot implements TaskSnapshot {
  const _TaskSnapshot({required this.taskId, required this.accountId, @JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) required this.state, required this.revision, this.summary, this.activeForm});
  factory _TaskSnapshot.fromJson(Map<String, dynamic> json) => _$TaskSnapshotFromJson(json);

@override final  String taskId;
@override final  String accountId;
@override@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) final  OrchestrationTaskState state;
@override final  int revision;
@override final  String? summary;
@override final  AdaptiveFormSchema? activeForm;

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$TaskSnapshotCopyWith<_TaskSnapshot> get copyWith => __$TaskSnapshotCopyWithImpl<_TaskSnapshot>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$TaskSnapshotToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _TaskSnapshot&&(identical(other.taskId, taskId) || other.taskId == taskId)&&(identical(other.accountId, accountId) || other.accountId == accountId)&&(identical(other.state, state) || other.state == state)&&(identical(other.revision, revision) || other.revision == revision)&&(identical(other.summary, summary) || other.summary == summary)&&(identical(other.activeForm, activeForm) || other.activeForm == activeForm));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,taskId,accountId,state,revision,summary,activeForm);
}

@override
String toString() {
    return 'TaskSnapshot(taskId: $taskId, accountId: $accountId, state: $state, revision: $revision, summary: $summary, activeForm: $activeForm)';
}


}

/// @nodoc
abstract mixin class _$TaskSnapshotCopyWith<$Res> implements $TaskSnapshotCopyWith<$Res> {
  factory _$TaskSnapshotCopyWith(_TaskSnapshot value, $Res Function(_TaskSnapshot) _then) = __$TaskSnapshotCopyWithImpl;
@override @useResult
$Res call({
 String taskId, String accountId,@JsonKey(unknownEnumValue: OrchestrationTaskState.unknown) OrchestrationTaskState state, int revision, String? summary, AdaptiveFormSchema? activeForm
});


@override $AdaptiveFormSchemaCopyWith<$Res>? get activeForm;

}
/// @nodoc
class __$TaskSnapshotCopyWithImpl<$Res>
    implements _$TaskSnapshotCopyWith<$Res> {
  __$TaskSnapshotCopyWithImpl(this._self, this._then);

  final _TaskSnapshot _self;
  final $Res Function(_TaskSnapshot) _then;

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? taskId = null,Object? accountId = null,Object? state = null,Object? revision = null,Object? summary = freezed,Object? activeForm = freezed,}) {
  return _then(_TaskSnapshot(
taskId: null == taskId ? _self.taskId : taskId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,state: null == state ? _self.state : state // ignore: cast_nullable_to_non_nullable
as OrchestrationTaskState,revision: null == revision ? _self.revision : revision // ignore: cast_nullable_to_non_nullable
as int,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,activeForm: freezed == activeForm ? _self.activeForm : activeForm // ignore: cast_nullable_to_non_nullable
as AdaptiveFormSchema?,
  ));
}

/// Create a copy of TaskSnapshot
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AdaptiveFormSchemaCopyWith<$Res>? get activeForm {
    if (_self.activeForm == null) {
    return null;
  }

  return $AdaptiveFormSchemaCopyWith<$Res>(_self.activeForm!, (value) {
    return _then(_self.copyWith(activeForm: value));
  });
}
}

/// @nodoc
mixin _$SseEventEnvelope {

 String get id; String get event; String get data;
/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SseEventEnvelopeCopyWith<SseEventEnvelope> get copyWith => _$SseEventEnvelopeCopyWithImpl<SseEventEnvelope>(this as SseEventEnvelope, _$identity);



@override
bool operator ==(Object other) {
  final _this = this as SseEventEnvelope;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SseEventEnvelope&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.event, _this.event) || other.event == _this.event)&&(identical(other.data, _this.data) || other.data == _this.data));
}


@override
int get hashCode {
  final _this = this as SseEventEnvelope;
  return Object.hash(runtimeType,_this.id,_this.event,_this.data);
}

@override
String toString() {
  final _this = this as SseEventEnvelope;
  return 'SseEventEnvelope(id: ${_this.id}, event: ${_this.event}, data: ${_this.data})';
}


}

/// @nodoc
abstract mixin class $SseEventEnvelopeCopyWith<$Res>  {
  factory $SseEventEnvelopeCopyWith(SseEventEnvelope value, $Res Function(SseEventEnvelope) _then) = _$SseEventEnvelopeCopyWithImpl;
@useResult
$Res call({
 String id, String event, String data
});




}
/// @nodoc
class _$SseEventEnvelopeCopyWithImpl<$Res>
    implements $SseEventEnvelopeCopyWith<$Res> {
  _$SseEventEnvelopeCopyWithImpl(this._self, this._then);

  final SseEventEnvelope _self;
  final $Res Function(SseEventEnvelope) _then;

/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? event = null,Object? data = null,}) {
  return _then(SseEventEnvelope(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,event: null == event ? _self.event : event // ignore: cast_nullable_to_non_nullable
as String,data: null == data ? _self.data : data // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [SseEventEnvelope].
extension SseEventEnvelopePatterns on SseEventEnvelope {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SseEventEnvelope value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SseEventEnvelope value)  $default,){
final _that = this;
switch (_that) {
case _SseEventEnvelope():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SseEventEnvelope value)?  $default,){
final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String event,  String data)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that.id,_that.event,_that.data);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String event,  String data)  $default,) {final _that = this;
switch (_that) {
case _SseEventEnvelope():
return $default(_that.id,_that.event,_that.data);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String event,  String data)?  $default,) {final _that = this;
switch (_that) {
case _SseEventEnvelope() when $default != null:
return $default(_that.id,_that.event,_that.data);case _:
  return null;

}
}

}

/// @nodoc


class _SseEventEnvelope implements SseEventEnvelope {
  const _SseEventEnvelope({required this.id, required this.event, required this.data});
  

@override final  String id;
@override final  String event;
@override final  String data;

/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SseEventEnvelopeCopyWith<_SseEventEnvelope> get copyWith => __$SseEventEnvelopeCopyWithImpl<_SseEventEnvelope>(this, _$identity);



@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SseEventEnvelope&&(identical(other.id, id) || other.id == id)&&(identical(other.event, event) || other.event == event)&&(identical(other.data, data) || other.data == data));
}


@override
int get hashCode {
    return Object.hash(runtimeType,id,event,data);
}

@override
String toString() {
    return 'SseEventEnvelope(id: $id, event: $event, data: $data)';
}


}

/// @nodoc
abstract mixin class _$SseEventEnvelopeCopyWith<$Res> implements $SseEventEnvelopeCopyWith<$Res> {
  factory _$SseEventEnvelopeCopyWith(_SseEventEnvelope value, $Res Function(_SseEventEnvelope) _then) = __$SseEventEnvelopeCopyWithImpl;
@override @useResult
$Res call({
 String id, String event, String data
});




}
/// @nodoc
class __$SseEventEnvelopeCopyWithImpl<$Res>
    implements _$SseEventEnvelopeCopyWith<$Res> {
  __$SseEventEnvelopeCopyWithImpl(this._self, this._then);

  final _SseEventEnvelope _self;
  final $Res Function(_SseEventEnvelope) _then;

/// Create a copy of SseEventEnvelope
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? event = null,Object? data = null,}) {
  return _then(_SseEventEnvelope(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,event: null == event ? _self.event : event // ignore: cast_nullable_to_non_nullable
as String,data: null == data ? _self.data : data // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$OnboardingCareerGoal {

 String? get targetRole;@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? get level; String? get location;
/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<OnboardingCareerGoal> get copyWith => _$OnboardingCareerGoalCopyWithImpl<OnboardingCareerGoal>(this as OnboardingCareerGoal, _$identity);

  /// Serializes this OnboardingCareerGoal to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingCareerGoal;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingCareerGoal&&(identical(other.targetRole, _this.targetRole) || other.targetRole == _this.targetRole)&&(identical(other.level, _this.level) || other.level == _this.level)&&(identical(other.location, _this.location) || other.location == _this.location));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingCareerGoal;
  return Object.hash(runtimeType,_this.targetRole,_this.level,_this.location);
}

@override
String toString() {
  final _this = this as OnboardingCareerGoal;
  return 'OnboardingCareerGoal(targetRole: ${_this.targetRole}, level: ${_this.level}, location: ${_this.location})';
}


}

/// @nodoc
abstract mixin class $OnboardingCareerGoalCopyWith<$Res>  {
  factory $OnboardingCareerGoalCopyWith(OnboardingCareerGoal value, $Res Function(OnboardingCareerGoal) _then) = _$OnboardingCareerGoalCopyWithImpl;
@useResult
$Res call({
 String? targetRole,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? location
});




}
/// @nodoc
class _$OnboardingCareerGoalCopyWithImpl<$Res>
    implements $OnboardingCareerGoalCopyWith<$Res> {
  _$OnboardingCareerGoalCopyWithImpl(this._self, this._then);

  final OnboardingCareerGoal _self;
  final $Res Function(OnboardingCareerGoal) _then;

/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? targetRole = freezed,Object? level = freezed,Object? location = freezed,}) {
  return _then(OnboardingCareerGoal(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [OnboardingCareerGoal].
extension OnboardingCareerGoalPatterns on OnboardingCareerGoal {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingCareerGoal value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingCareerGoal value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerGoal():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingCareerGoal value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? location)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that.targetRole,_that.level,_that.location);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? location)  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerGoal():
return $default(_that.targetRole,_that.level,_that.location);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? location)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerGoal() when $default != null:
return $default(_that.targetRole,_that.level,_that.location);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _OnboardingCareerGoal implements OnboardingCareerGoal {
  const _OnboardingCareerGoal({this.targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown) this.level, this.location});
  factory _OnboardingCareerGoal.fromJson(Map<String, dynamic> json) => _$OnboardingCareerGoalFromJson(json);

@override final  String? targetRole;
@override@JsonKey(unknownEnumValue: CareerLevel.unknown) final  CareerLevel? level;
@override final  String? location;

/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingCareerGoalCopyWith<_OnboardingCareerGoal> get copyWith => __$OnboardingCareerGoalCopyWithImpl<_OnboardingCareerGoal>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingCareerGoalToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingCareerGoal&&(identical(other.targetRole, targetRole) || other.targetRole == targetRole)&&(identical(other.level, level) || other.level == level)&&(identical(other.location, location) || other.location == location));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,targetRole,level,location);
}

@override
String toString() {
    return 'OnboardingCareerGoal(targetRole: $targetRole, level: $level, location: $location)';
}


}

/// @nodoc
abstract mixin class _$OnboardingCareerGoalCopyWith<$Res> implements $OnboardingCareerGoalCopyWith<$Res> {
  factory _$OnboardingCareerGoalCopyWith(_OnboardingCareerGoal value, $Res Function(_OnboardingCareerGoal) _then) = __$OnboardingCareerGoalCopyWithImpl;
@override @useResult
$Res call({
 String? targetRole,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? location
});




}
/// @nodoc
class __$OnboardingCareerGoalCopyWithImpl<$Res>
    implements _$OnboardingCareerGoalCopyWith<$Res> {
  __$OnboardingCareerGoalCopyWithImpl(this._self, this._then);

  final _OnboardingCareerGoal _self;
  final $Res Function(_OnboardingCareerGoal) _then;

/// Create a copy of OnboardingCareerGoal
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? targetRole = freezed,Object? level = freezed,Object? location = freezed,}) {
  return _then(_OnboardingCareerGoal(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$OnboardingCareerContext {

 List<String> get skills; String? get summaryNote;
/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<OnboardingCareerContext> get copyWith => _$OnboardingCareerContextCopyWithImpl<OnboardingCareerContext>(this as OnboardingCareerContext, _$identity);

  /// Serializes this OnboardingCareerContext to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingCareerContext;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingCareerContext&&const DeepCollectionEquality().equals(other.skills, _this.skills)&&(identical(other.summaryNote, _this.summaryNote) || other.summaryNote == _this.summaryNote));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingCareerContext;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.skills),_this.summaryNote);
}

@override
String toString() {
  final _this = this as OnboardingCareerContext;
  return 'OnboardingCareerContext(skills: ${_this.skills}, summaryNote: ${_this.summaryNote})';
}


}

/// @nodoc
abstract mixin class $OnboardingCareerContextCopyWith<$Res>  {
  factory $OnboardingCareerContextCopyWith(OnboardingCareerContext value, $Res Function(OnboardingCareerContext) _then) = _$OnboardingCareerContextCopyWithImpl;
@useResult
$Res call({
 List<String> skills, String? summaryNote
});




}
/// @nodoc
class _$OnboardingCareerContextCopyWithImpl<$Res>
    implements $OnboardingCareerContextCopyWith<$Res> {
  _$OnboardingCareerContextCopyWithImpl(this._self, this._then);

  final OnboardingCareerContext _self;
  final $Res Function(OnboardingCareerContext) _then;

/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? skills = null,Object? summaryNote = freezed,}) {
  return _then(OnboardingCareerContext(
skills: null == skills ? _self.skills : skills // ignore: cast_nullable_to_non_nullable
as List<String>,summaryNote: freezed == summaryNote ? _self.summaryNote : summaryNote // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [OnboardingCareerContext].
extension OnboardingCareerContextPatterns on OnboardingCareerContext {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingCareerContext value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingCareerContext value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerContext():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingCareerContext value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<String> skills,  String? summaryNote)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that.skills,_that.summaryNote);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<String> skills,  String? summaryNote)  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerContext():
return $default(_that.skills,_that.summaryNote);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<String> skills,  String? summaryNote)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingCareerContext() when $default != null:
return $default(_that.skills,_that.summaryNote);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _OnboardingCareerContext implements OnboardingCareerContext {
  const _OnboardingCareerContext({ List<String> skills = const <String>[], this.summaryNote}): _skills = skills;
  factory _OnboardingCareerContext.fromJson(Map<String, dynamic> json) => _$OnboardingCareerContextFromJson(json);

 final  List<String> _skills;
@override@JsonKey() List<String> get skills {
  if (_skills is EqualUnmodifiableListView) return _skills;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_skills);
}

@override final  String? summaryNote;

/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingCareerContextCopyWith<_OnboardingCareerContext> get copyWith => __$OnboardingCareerContextCopyWithImpl<_OnboardingCareerContext>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingCareerContextToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingCareerContext&&const DeepCollectionEquality().equals(other.skills, _skills)&&(identical(other.summaryNote, summaryNote) || other.summaryNote == summaryNote));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_skills),summaryNote);
}

@override
String toString() {
    return 'OnboardingCareerContext(skills: $skills, summaryNote: $summaryNote)';
}


}

/// @nodoc
abstract mixin class _$OnboardingCareerContextCopyWith<$Res> implements $OnboardingCareerContextCopyWith<$Res> {
  factory _$OnboardingCareerContextCopyWith(_OnboardingCareerContext value, $Res Function(_OnboardingCareerContext) _then) = __$OnboardingCareerContextCopyWithImpl;
@override @useResult
$Res call({
 List<String> skills, String? summaryNote
});




}
/// @nodoc
class __$OnboardingCareerContextCopyWithImpl<$Res>
    implements _$OnboardingCareerContextCopyWith<$Res> {
  __$OnboardingCareerContextCopyWithImpl(this._self, this._then);

  final _OnboardingCareerContext _self;
  final $Res Function(_OnboardingCareerContext) _then;

/// Create a copy of OnboardingCareerContext
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? skills = null,Object? summaryNote = freezed,}) {
  return _then(_OnboardingCareerContext(
skills: null == skills ? _self._skills : skills // ignore: cast_nullable_to_non_nullable
as List<String>,summaryNote: freezed == summaryNote ? _self.summaryNote : summaryNote // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$OnboardingAgentDraft {

 String? get targetRole; String? get location;@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? get level; String? get preferredDailyTime; bool get scheduleConsentDraft;
/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<OnboardingAgentDraft> get copyWith => _$OnboardingAgentDraftCopyWithImpl<OnboardingAgentDraft>(this as OnboardingAgentDraft, _$identity);

  /// Serializes this OnboardingAgentDraft to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingAgentDraft;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingAgentDraft&&(identical(other.targetRole, _this.targetRole) || other.targetRole == _this.targetRole)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.level, _this.level) || other.level == _this.level)&&(identical(other.preferredDailyTime, _this.preferredDailyTime) || other.preferredDailyTime == _this.preferredDailyTime)&&(identical(other.scheduleConsentDraft, _this.scheduleConsentDraft) || other.scheduleConsentDraft == _this.scheduleConsentDraft));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingAgentDraft;
  return Object.hash(runtimeType,_this.targetRole,_this.location,_this.level,_this.preferredDailyTime,_this.scheduleConsentDraft);
}

@override
String toString() {
  final _this = this as OnboardingAgentDraft;
  return 'OnboardingAgentDraft(targetRole: ${_this.targetRole}, location: ${_this.location}, level: ${_this.level}, preferredDailyTime: ${_this.preferredDailyTime}, scheduleConsentDraft: ${_this.scheduleConsentDraft})';
}


}

/// @nodoc
abstract mixin class $OnboardingAgentDraftCopyWith<$Res>  {
  factory $OnboardingAgentDraftCopyWith(OnboardingAgentDraft value, $Res Function(OnboardingAgentDraft) _then) = _$OnboardingAgentDraftCopyWithImpl;
@useResult
$Res call({
 String? targetRole, String? location,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? preferredDailyTime, bool scheduleConsentDraft
});




}
/// @nodoc
class _$OnboardingAgentDraftCopyWithImpl<$Res>
    implements $OnboardingAgentDraftCopyWith<$Res> {
  _$OnboardingAgentDraftCopyWithImpl(this._self, this._then);

  final OnboardingAgentDraft _self;
  final $Res Function(OnboardingAgentDraft) _then;

/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? targetRole = freezed,Object? location = freezed,Object? level = freezed,Object? preferredDailyTime = freezed,Object? scheduleConsentDraft = null,}) {
  return _then(OnboardingAgentDraft(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredDailyTime: freezed == preferredDailyTime ? _self.preferredDailyTime : preferredDailyTime // ignore: cast_nullable_to_non_nullable
as String?,scheduleConsentDraft: null == scheduleConsentDraft ? _self.scheduleConsentDraft : scheduleConsentDraft // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [OnboardingAgentDraft].
extension OnboardingAgentDraftPatterns on OnboardingAgentDraft {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingAgentDraft value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingAgentDraft value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingAgentDraft():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingAgentDraft value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? targetRole,  String? location, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? preferredDailyTime,  bool scheduleConsentDraft)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that.targetRole,_that.location,_that.level,_that.preferredDailyTime,_that.scheduleConsentDraft);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? targetRole,  String? location, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? preferredDailyTime,  bool scheduleConsentDraft)  $default,) {final _that = this;
switch (_that) {
case _OnboardingAgentDraft():
return $default(_that.targetRole,_that.location,_that.level,_that.preferredDailyTime,_that.scheduleConsentDraft);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? targetRole,  String? location, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  String? preferredDailyTime,  bool scheduleConsentDraft)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingAgentDraft() when $default != null:
return $default(_that.targetRole,_that.location,_that.level,_that.preferredDailyTime,_that.scheduleConsentDraft);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _OnboardingAgentDraft implements OnboardingAgentDraft {
  const _OnboardingAgentDraft({this.targetRole, this.location, @JsonKey(unknownEnumValue: CareerLevel.unknown) this.level, this.preferredDailyTime, this.scheduleConsentDraft = false});
  factory _OnboardingAgentDraft.fromJson(Map<String, dynamic> json) => _$OnboardingAgentDraftFromJson(json);

@override final  String? targetRole;
@override final  String? location;
@override@JsonKey(unknownEnumValue: CareerLevel.unknown) final  CareerLevel? level;
@override final  String? preferredDailyTime;
@override@JsonKey() final  bool scheduleConsentDraft;

/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingAgentDraftCopyWith<_OnboardingAgentDraft> get copyWith => __$OnboardingAgentDraftCopyWithImpl<_OnboardingAgentDraft>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingAgentDraftToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingAgentDraft&&(identical(other.targetRole, targetRole) || other.targetRole == targetRole)&&(identical(other.location, location) || other.location == location)&&(identical(other.level, level) || other.level == level)&&(identical(other.preferredDailyTime, preferredDailyTime) || other.preferredDailyTime == preferredDailyTime)&&(identical(other.scheduleConsentDraft, scheduleConsentDraft) || other.scheduleConsentDraft == scheduleConsentDraft));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,targetRole,location,level,preferredDailyTime,scheduleConsentDraft);
}

@override
String toString() {
    return 'OnboardingAgentDraft(targetRole: $targetRole, location: $location, level: $level, preferredDailyTime: $preferredDailyTime, scheduleConsentDraft: $scheduleConsentDraft)';
}


}

/// @nodoc
abstract mixin class _$OnboardingAgentDraftCopyWith<$Res> implements $OnboardingAgentDraftCopyWith<$Res> {
  factory _$OnboardingAgentDraftCopyWith(_OnboardingAgentDraft value, $Res Function(_OnboardingAgentDraft) _then) = __$OnboardingAgentDraftCopyWithImpl;
@override @useResult
$Res call({
 String? targetRole, String? location,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, String? preferredDailyTime, bool scheduleConsentDraft
});




}
/// @nodoc
class __$OnboardingAgentDraftCopyWithImpl<$Res>
    implements _$OnboardingAgentDraftCopyWith<$Res> {
  __$OnboardingAgentDraftCopyWithImpl(this._self, this._then);

  final _OnboardingAgentDraft _self;
  final $Res Function(_OnboardingAgentDraft) _then;

/// Create a copy of OnboardingAgentDraft
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? targetRole = freezed,Object? location = freezed,Object? level = freezed,Object? preferredDailyTime = freezed,Object? scheduleConsentDraft = null,}) {
  return _then(_OnboardingAgentDraft(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredDailyTime: freezed == preferredDailyTime ? _self.preferredDailyTime : preferredDailyTime // ignore: cast_nullable_to_non_nullable
as String?,scheduleConsentDraft: null == scheduleConsentDraft ? _self.scheduleConsentDraft : scheduleConsentDraft // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}


/// @nodoc
mixin _$OnboardingStateView {

@JsonKey(unknownEnumValue: OnboardingStep.unknown) OnboardingStep get currentStep; bool get isCompleted; String? get completedAt;@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> get skippedSteps; OnboardingCareerGoal? get careerGoal; OnboardingCareerContext? get careerContext; OnboardingAgentDraft? get agentDraft;@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) NotificationOnboardingChoice get notificationChoice; int get version; String? get updatedAt;
/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$OnboardingStateViewCopyWith<OnboardingStateView> get copyWith => _$OnboardingStateViewCopyWithImpl<OnboardingStateView>(this as OnboardingStateView, _$identity);

  /// Serializes this OnboardingStateView to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as OnboardingStateView;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is OnboardingStateView&&(identical(other.currentStep, _this.currentStep) || other.currentStep == _this.currentStep)&&(identical(other.isCompleted, _this.isCompleted) || other.isCompleted == _this.isCompleted)&&(identical(other.completedAt, _this.completedAt) || other.completedAt == _this.completedAt)&&const DeepCollectionEquality().equals(other.skippedSteps, _this.skippedSteps)&&(identical(other.careerGoal, _this.careerGoal) || other.careerGoal == _this.careerGoal)&&(identical(other.careerContext, _this.careerContext) || other.careerContext == _this.careerContext)&&(identical(other.agentDraft, _this.agentDraft) || other.agentDraft == _this.agentDraft)&&(identical(other.notificationChoice, _this.notificationChoice) || other.notificationChoice == _this.notificationChoice)&&(identical(other.version, _this.version) || other.version == _this.version)&&(identical(other.updatedAt, _this.updatedAt) || other.updatedAt == _this.updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as OnboardingStateView;
  return Object.hash(runtimeType,_this.currentStep,_this.isCompleted,_this.completedAt,const DeepCollectionEquality().hash(_this.skippedSteps),_this.careerGoal,_this.careerContext,_this.agentDraft,_this.notificationChoice,_this.version,_this.updatedAt);
}

@override
String toString() {
  final _this = this as OnboardingStateView;
  return 'OnboardingStateView(currentStep: ${_this.currentStep}, isCompleted: ${_this.isCompleted}, completedAt: ${_this.completedAt}, skippedSteps: ${_this.skippedSteps}, careerGoal: ${_this.careerGoal}, careerContext: ${_this.careerContext}, agentDraft: ${_this.agentDraft}, notificationChoice: ${_this.notificationChoice}, version: ${_this.version}, updatedAt: ${_this.updatedAt})';
}


}

/// @nodoc
abstract mixin class $OnboardingStateViewCopyWith<$Res>  {
  factory $OnboardingStateViewCopyWith(OnboardingStateView value, $Res Function(OnboardingStateView) _then) = _$OnboardingStateViewCopyWithImpl;
@useResult
$Res call({
@JsonKey(unknownEnumValue: OnboardingStep.unknown) OnboardingStep currentStep, bool isCompleted, String? completedAt,@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> skippedSteps, OnboardingCareerGoal? careerGoal, OnboardingCareerContext? careerContext, OnboardingAgentDraft? agentDraft,@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) NotificationOnboardingChoice notificationChoice, int version, String? updatedAt
});


$OnboardingCareerGoalCopyWith<$Res>? get careerGoal;$OnboardingCareerContextCopyWith<$Res>? get careerContext;$OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class _$OnboardingStateViewCopyWithImpl<$Res>
    implements $OnboardingStateViewCopyWith<$Res> {
  _$OnboardingStateViewCopyWithImpl(this._self, this._then);

  final OnboardingStateView _self;
  final $Res Function(OnboardingStateView) _then;

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? currentStep = null,Object? isCompleted = null,Object? completedAt = freezed,Object? skippedSteps = null,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = null,Object? version = null,Object? updatedAt = freezed,}) {
  return _then(OnboardingStateView(
currentStep: null == currentStep ? _self.currentStep : currentStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,isCompleted: null == isCompleted ? _self.isCompleted : isCompleted // ignore: cast_nullable_to_non_nullable
as bool,completedAt: freezed == completedAt ? _self.completedAt : completedAt // ignore: cast_nullable_to_non_nullable
as String?,skippedSteps: null == skippedSteps ? _self.skippedSteps : skippedSteps // ignore: cast_nullable_to_non_nullable
as List<OnboardingStep>,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: null == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice,version: null == version ? _self.version : version // ignore: cast_nullable_to_non_nullable
as int,updatedAt: freezed == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}
/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// Adds pattern-matching-related methods to [OnboardingStateView].
extension OnboardingStateViewPatterns on OnboardingStateView {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _OnboardingStateView value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _OnboardingStateView value)  $default,){
final _that = this;
switch (_that) {
case _OnboardingStateView():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _OnboardingStateView value)?  $default,){
final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: OnboardingStep.unknown)  OnboardingStep currentStep,  bool isCompleted,  String? completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps,  OnboardingCareerGoal? careerGoal,  OnboardingCareerContext? careerContext,  OnboardingAgentDraft? agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown)  NotificationOnboardingChoice notificationChoice,  int version,  String? updatedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that.currentStep,_that.isCompleted,_that.completedAt,_that.skippedSteps,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.version,_that.updatedAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: OnboardingStep.unknown)  OnboardingStep currentStep,  bool isCompleted,  String? completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps,  OnboardingCareerGoal? careerGoal,  OnboardingCareerContext? careerContext,  OnboardingAgentDraft? agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown)  NotificationOnboardingChoice notificationChoice,  int version,  String? updatedAt)  $default,) {final _that = this;
switch (_that) {
case _OnboardingStateView():
return $default(_that.currentStep,_that.isCompleted,_that.completedAt,_that.skippedSteps,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.version,_that.updatedAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(unknownEnumValue: OnboardingStep.unknown)  OnboardingStep currentStep,  bool isCompleted,  String? completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps,  OnboardingCareerGoal? careerGoal,  OnboardingCareerContext? careerContext,  OnboardingAgentDraft? agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown)  NotificationOnboardingChoice notificationChoice,  int version,  String? updatedAt)?  $default,) {final _that = this;
switch (_that) {
case _OnboardingStateView() when $default != null:
return $default(_that.currentStep,_that.isCompleted,_that.completedAt,_that.skippedSteps,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.version,_that.updatedAt);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _OnboardingStateView implements OnboardingStateView {
  const _OnboardingStateView({@JsonKey(unknownEnumValue: OnboardingStep.unknown) required this.currentStep, required this.isCompleted, this.completedAt, @JsonKey(unknownEnumValue: OnboardingStep.unknown)  List<OnboardingStep> skippedSteps = const <OnboardingStep>[], this.careerGoal, this.careerContext, this.agentDraft, @JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) this.notificationChoice = NotificationOnboardingChoice.unset, this.version = 0, this.updatedAt}): _skippedSteps = skippedSteps;
  factory _OnboardingStateView.fromJson(Map<String, dynamic> json) => _$OnboardingStateViewFromJson(json);

@override@JsonKey(unknownEnumValue: OnboardingStep.unknown) final  OnboardingStep currentStep;
@override final  bool isCompleted;
@override final  String? completedAt;
 final  List<OnboardingStep> _skippedSteps;
@override@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> get skippedSteps {
  if (_skippedSteps is EqualUnmodifiableListView) return _skippedSteps;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_skippedSteps);
}

@override final  OnboardingCareerGoal? careerGoal;
@override final  OnboardingCareerContext? careerContext;
@override final  OnboardingAgentDraft? agentDraft;
@override@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) final  NotificationOnboardingChoice notificationChoice;
@override@JsonKey() final  int version;
@override final  String? updatedAt;

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$OnboardingStateViewCopyWith<_OnboardingStateView> get copyWith => __$OnboardingStateViewCopyWithImpl<_OnboardingStateView>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$OnboardingStateViewToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _OnboardingStateView&&(identical(other.currentStep, currentStep) || other.currentStep == currentStep)&&(identical(other.isCompleted, isCompleted) || other.isCompleted == isCompleted)&&(identical(other.completedAt, completedAt) || other.completedAt == completedAt)&&const DeepCollectionEquality().equals(other.skippedSteps, _skippedSteps)&&(identical(other.careerGoal, careerGoal) || other.careerGoal == careerGoal)&&(identical(other.careerContext, careerContext) || other.careerContext == careerContext)&&(identical(other.agentDraft, agentDraft) || other.agentDraft == agentDraft)&&(identical(other.notificationChoice, notificationChoice) || other.notificationChoice == notificationChoice)&&(identical(other.version, version) || other.version == version)&&(identical(other.updatedAt, updatedAt) || other.updatedAt == updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,currentStep,isCompleted,completedAt,const DeepCollectionEquality().hash(_skippedSteps),careerGoal,careerContext,agentDraft,notificationChoice,version,updatedAt);
}

@override
String toString() {
    return 'OnboardingStateView(currentStep: $currentStep, isCompleted: $isCompleted, completedAt: $completedAt, skippedSteps: $skippedSteps, careerGoal: $careerGoal, careerContext: $careerContext, agentDraft: $agentDraft, notificationChoice: $notificationChoice, version: $version, updatedAt: $updatedAt)';
}


}

/// @nodoc
abstract mixin class _$OnboardingStateViewCopyWith<$Res> implements $OnboardingStateViewCopyWith<$Res> {
  factory _$OnboardingStateViewCopyWith(_OnboardingStateView value, $Res Function(_OnboardingStateView) _then) = __$OnboardingStateViewCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(unknownEnumValue: OnboardingStep.unknown) OnboardingStep currentStep, bool isCompleted, String? completedAt,@JsonKey(unknownEnumValue: OnboardingStep.unknown) List<OnboardingStep> skippedSteps, OnboardingCareerGoal? careerGoal, OnboardingCareerContext? careerContext, OnboardingAgentDraft? agentDraft,@JsonKey(unknownEnumValue: NotificationOnboardingChoice.unknown) NotificationOnboardingChoice notificationChoice, int version, String? updatedAt
});


@override $OnboardingCareerGoalCopyWith<$Res>? get careerGoal;@override $OnboardingCareerContextCopyWith<$Res>? get careerContext;@override $OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class __$OnboardingStateViewCopyWithImpl<$Res>
    implements _$OnboardingStateViewCopyWith<$Res> {
  __$OnboardingStateViewCopyWithImpl(this._self, this._then);

  final _OnboardingStateView _self;
  final $Res Function(_OnboardingStateView) _then;

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? currentStep = null,Object? isCompleted = null,Object? completedAt = freezed,Object? skippedSteps = null,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = null,Object? version = null,Object? updatedAt = freezed,}) {
  return _then(_OnboardingStateView(
currentStep: null == currentStep ? _self.currentStep : currentStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,isCompleted: null == isCompleted ? _self.isCompleted : isCompleted // ignore: cast_nullable_to_non_nullable
as bool,completedAt: freezed == completedAt ? _self.completedAt : completedAt // ignore: cast_nullable_to_non_nullable
as String?,skippedSteps: null == skippedSteps ? _self._skippedSteps : skippedSteps // ignore: cast_nullable_to_non_nullable
as List<OnboardingStep>,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: null == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice,version: null == version ? _self.version : version // ignore: cast_nullable_to_non_nullable
as int,updatedAt: freezed == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of OnboardingStateView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// @nodoc
mixin _$PatchOnboardingInput {

 OnboardingStep get nextStep;@JsonKey(includeIfNull: false) OnboardingStep? get markSkippedStep;@JsonKey(includeIfNull: false) OnboardingCareerGoal? get careerGoal;@JsonKey(includeIfNull: false) OnboardingCareerContext? get careerContext;@JsonKey(includeIfNull: false) OnboardingAgentDraft? get agentDraft;@JsonKey(includeIfNull: false) NotificationOnboardingChoice? get notificationChoice;@JsonKey(includeIfNull: false) int? get expectedVersion;
/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PatchOnboardingInputCopyWith<PatchOnboardingInput> get copyWith => _$PatchOnboardingInputCopyWithImpl<PatchOnboardingInput>(this as PatchOnboardingInput, _$identity);

  /// Serializes this PatchOnboardingInput to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PatchOnboardingInput;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PatchOnboardingInput&&(identical(other.nextStep, _this.nextStep) || other.nextStep == _this.nextStep)&&(identical(other.markSkippedStep, _this.markSkippedStep) || other.markSkippedStep == _this.markSkippedStep)&&(identical(other.careerGoal, _this.careerGoal) || other.careerGoal == _this.careerGoal)&&(identical(other.careerContext, _this.careerContext) || other.careerContext == _this.careerContext)&&(identical(other.agentDraft, _this.agentDraft) || other.agentDraft == _this.agentDraft)&&(identical(other.notificationChoice, _this.notificationChoice) || other.notificationChoice == _this.notificationChoice)&&(identical(other.expectedVersion, _this.expectedVersion) || other.expectedVersion == _this.expectedVersion));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PatchOnboardingInput;
  return Object.hash(runtimeType,_this.nextStep,_this.markSkippedStep,_this.careerGoal,_this.careerContext,_this.agentDraft,_this.notificationChoice,_this.expectedVersion);
}

@override
String toString() {
  final _this = this as PatchOnboardingInput;
  return 'PatchOnboardingInput(nextStep: ${_this.nextStep}, markSkippedStep: ${_this.markSkippedStep}, careerGoal: ${_this.careerGoal}, careerContext: ${_this.careerContext}, agentDraft: ${_this.agentDraft}, notificationChoice: ${_this.notificationChoice}, expectedVersion: ${_this.expectedVersion})';
}


}

/// @nodoc
abstract mixin class $PatchOnboardingInputCopyWith<$Res>  {
  factory $PatchOnboardingInputCopyWith(PatchOnboardingInput value, $Res Function(PatchOnboardingInput) _then) = _$PatchOnboardingInputCopyWithImpl;
@useResult
$Res call({
 OnboardingStep nextStep,@JsonKey(includeIfNull: false) OnboardingStep? markSkippedStep,@JsonKey(includeIfNull: false) OnboardingCareerGoal? careerGoal,@JsonKey(includeIfNull: false) OnboardingCareerContext? careerContext,@JsonKey(includeIfNull: false) OnboardingAgentDraft? agentDraft,@JsonKey(includeIfNull: false) NotificationOnboardingChoice? notificationChoice,@JsonKey(includeIfNull: false) int? expectedVersion
});


$OnboardingCareerGoalCopyWith<$Res>? get careerGoal;$OnboardingCareerContextCopyWith<$Res>? get careerContext;$OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class _$PatchOnboardingInputCopyWithImpl<$Res>
    implements $PatchOnboardingInputCopyWith<$Res> {
  _$PatchOnboardingInputCopyWithImpl(this._self, this._then);

  final PatchOnboardingInput _self;
  final $Res Function(PatchOnboardingInput) _then;

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? nextStep = null,Object? markSkippedStep = freezed,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = freezed,Object? expectedVersion = freezed,}) {
  return _then(PatchOnboardingInput(
nextStep: null == nextStep ? _self.nextStep : nextStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,markSkippedStep: freezed == markSkippedStep ? _self.markSkippedStep : markSkippedStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep?,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: freezed == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice?,expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}
/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// Adds pattern-matching-related methods to [PatchOnboardingInput].
extension PatchOnboardingInputPatterns on PatchOnboardingInput {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PatchOnboardingInput value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PatchOnboardingInput value)  $default,){
final _that = this;
switch (_that) {
case _PatchOnboardingInput():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PatchOnboardingInput value)?  $default,){
final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( OnboardingStep nextStep, @JsonKey(includeIfNull: false)  OnboardingStep? markSkippedStep, @JsonKey(includeIfNull: false)  OnboardingCareerGoal? careerGoal, @JsonKey(includeIfNull: false)  OnboardingCareerContext? careerContext, @JsonKey(includeIfNull: false)  OnboardingAgentDraft? agentDraft, @JsonKey(includeIfNull: false)  NotificationOnboardingChoice? notificationChoice, @JsonKey(includeIfNull: false)  int? expectedVersion)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that.nextStep,_that.markSkippedStep,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.expectedVersion);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( OnboardingStep nextStep, @JsonKey(includeIfNull: false)  OnboardingStep? markSkippedStep, @JsonKey(includeIfNull: false)  OnboardingCareerGoal? careerGoal, @JsonKey(includeIfNull: false)  OnboardingCareerContext? careerContext, @JsonKey(includeIfNull: false)  OnboardingAgentDraft? agentDraft, @JsonKey(includeIfNull: false)  NotificationOnboardingChoice? notificationChoice, @JsonKey(includeIfNull: false)  int? expectedVersion)  $default,) {final _that = this;
switch (_that) {
case _PatchOnboardingInput():
return $default(_that.nextStep,_that.markSkippedStep,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.expectedVersion);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( OnboardingStep nextStep, @JsonKey(includeIfNull: false)  OnboardingStep? markSkippedStep, @JsonKey(includeIfNull: false)  OnboardingCareerGoal? careerGoal, @JsonKey(includeIfNull: false)  OnboardingCareerContext? careerContext, @JsonKey(includeIfNull: false)  OnboardingAgentDraft? agentDraft, @JsonKey(includeIfNull: false)  NotificationOnboardingChoice? notificationChoice, @JsonKey(includeIfNull: false)  int? expectedVersion)?  $default,) {final _that = this;
switch (_that) {
case _PatchOnboardingInput() when $default != null:
return $default(_that.nextStep,_that.markSkippedStep,_that.careerGoal,_that.careerContext,_that.agentDraft,_that.notificationChoice,_that.expectedVersion);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _PatchOnboardingInput implements PatchOnboardingInput {
  const _PatchOnboardingInput({required this.nextStep, @JsonKey(includeIfNull: false) this.markSkippedStep, @JsonKey(includeIfNull: false) this.careerGoal, @JsonKey(includeIfNull: false) this.careerContext, @JsonKey(includeIfNull: false) this.agentDraft, @JsonKey(includeIfNull: false) this.notificationChoice, @JsonKey(includeIfNull: false) this.expectedVersion});
  factory _PatchOnboardingInput.fromJson(Map<String, dynamic> json) => _$PatchOnboardingInputFromJson(json);

@override final  OnboardingStep nextStep;
@override@JsonKey(includeIfNull: false) final  OnboardingStep? markSkippedStep;
@override@JsonKey(includeIfNull: false) final  OnboardingCareerGoal? careerGoal;
@override@JsonKey(includeIfNull: false) final  OnboardingCareerContext? careerContext;
@override@JsonKey(includeIfNull: false) final  OnboardingAgentDraft? agentDraft;
@override@JsonKey(includeIfNull: false) final  NotificationOnboardingChoice? notificationChoice;
@override@JsonKey(includeIfNull: false) final  int? expectedVersion;

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PatchOnboardingInputCopyWith<_PatchOnboardingInput> get copyWith => __$PatchOnboardingInputCopyWithImpl<_PatchOnboardingInput>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PatchOnboardingInputToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PatchOnboardingInput&&(identical(other.nextStep, nextStep) || other.nextStep == nextStep)&&(identical(other.markSkippedStep, markSkippedStep) || other.markSkippedStep == markSkippedStep)&&(identical(other.careerGoal, careerGoal) || other.careerGoal == careerGoal)&&(identical(other.careerContext, careerContext) || other.careerContext == careerContext)&&(identical(other.agentDraft, agentDraft) || other.agentDraft == agentDraft)&&(identical(other.notificationChoice, notificationChoice) || other.notificationChoice == notificationChoice)&&(identical(other.expectedVersion, expectedVersion) || other.expectedVersion == expectedVersion));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,nextStep,markSkippedStep,careerGoal,careerContext,agentDraft,notificationChoice,expectedVersion);
}

@override
String toString() {
    return 'PatchOnboardingInput(nextStep: $nextStep, markSkippedStep: $markSkippedStep, careerGoal: $careerGoal, careerContext: $careerContext, agentDraft: $agentDraft, notificationChoice: $notificationChoice, expectedVersion: $expectedVersion)';
}


}

/// @nodoc
abstract mixin class _$PatchOnboardingInputCopyWith<$Res> implements $PatchOnboardingInputCopyWith<$Res> {
  factory _$PatchOnboardingInputCopyWith(_PatchOnboardingInput value, $Res Function(_PatchOnboardingInput) _then) = __$PatchOnboardingInputCopyWithImpl;
@override @useResult
$Res call({
 OnboardingStep nextStep,@JsonKey(includeIfNull: false) OnboardingStep? markSkippedStep,@JsonKey(includeIfNull: false) OnboardingCareerGoal? careerGoal,@JsonKey(includeIfNull: false) OnboardingCareerContext? careerContext,@JsonKey(includeIfNull: false) OnboardingAgentDraft? agentDraft,@JsonKey(includeIfNull: false) NotificationOnboardingChoice? notificationChoice,@JsonKey(includeIfNull: false) int? expectedVersion
});


@override $OnboardingCareerGoalCopyWith<$Res>? get careerGoal;@override $OnboardingCareerContextCopyWith<$Res>? get careerContext;@override $OnboardingAgentDraftCopyWith<$Res>? get agentDraft;

}
/// @nodoc
class __$PatchOnboardingInputCopyWithImpl<$Res>
    implements _$PatchOnboardingInputCopyWith<$Res> {
  __$PatchOnboardingInputCopyWithImpl(this._self, this._then);

  final _PatchOnboardingInput _self;
  final $Res Function(_PatchOnboardingInput) _then;

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? nextStep = null,Object? markSkippedStep = freezed,Object? careerGoal = freezed,Object? careerContext = freezed,Object? agentDraft = freezed,Object? notificationChoice = freezed,Object? expectedVersion = freezed,}) {
  return _then(_PatchOnboardingInput(
nextStep: null == nextStep ? _self.nextStep : nextStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep,markSkippedStep: freezed == markSkippedStep ? _self.markSkippedStep : markSkippedStep // ignore: cast_nullable_to_non_nullable
as OnboardingStep?,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as OnboardingCareerGoal?,careerContext: freezed == careerContext ? _self.careerContext : careerContext // ignore: cast_nullable_to_non_nullable
as OnboardingCareerContext?,agentDraft: freezed == agentDraft ? _self.agentDraft : agentDraft // ignore: cast_nullable_to_non_nullable
as OnboardingAgentDraft?,notificationChoice: freezed == notificationChoice ? _self.notificationChoice : notificationChoice // ignore: cast_nullable_to_non_nullable
as NotificationOnboardingChoice?,expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,
  ));
}

/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $OnboardingCareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingCareerContextCopyWith<$Res>? get careerContext {
    if (_self.careerContext == null) {
    return null;
  }

  return $OnboardingCareerContextCopyWith<$Res>(_self.careerContext!, (value) {
    return _then(_self.copyWith(careerContext: value));
  });
}/// Create a copy of PatchOnboardingInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingAgentDraftCopyWith<$Res>? get agentDraft {
    if (_self.agentDraft == null) {
    return null;
  }

  return $OnboardingAgentDraftCopyWith<$Res>(_self.agentDraft!, (value) {
    return _then(_self.copyWith(agentDraft: value));
  });
}
}


/// @nodoc
mixin _$MeProfileResponse {

 String get userId; String get accountId; int get accountEpoch; String get email; bool get emailVerified; String get displayName; String get role; OnboardingStateView get onboarding;
/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$MeProfileResponseCopyWith<MeProfileResponse> get copyWith => _$MeProfileResponseCopyWithImpl<MeProfileResponse>(this as MeProfileResponse, _$identity);

  /// Serializes this MeProfileResponse to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as MeProfileResponse;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is MeProfileResponse&&(identical(other.userId, _this.userId) || other.userId == _this.userId)&&(identical(other.accountId, _this.accountId) || other.accountId == _this.accountId)&&(identical(other.accountEpoch, _this.accountEpoch) || other.accountEpoch == _this.accountEpoch)&&(identical(other.email, _this.email) || other.email == _this.email)&&(identical(other.emailVerified, _this.emailVerified) || other.emailVerified == _this.emailVerified)&&(identical(other.displayName, _this.displayName) || other.displayName == _this.displayName)&&(identical(other.role, _this.role) || other.role == _this.role)&&(identical(other.onboarding, _this.onboarding) || other.onboarding == _this.onboarding));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as MeProfileResponse;
  return Object.hash(runtimeType,_this.userId,_this.accountId,_this.accountEpoch,_this.email,_this.emailVerified,_this.displayName,_this.role,_this.onboarding);
}

@override
String toString() {
  final _this = this as MeProfileResponse;
  return 'MeProfileResponse(userId: ${_this.userId}, accountId: ${_this.accountId}, accountEpoch: ${_this.accountEpoch}, email: ${_this.email}, emailVerified: ${_this.emailVerified}, displayName: ${_this.displayName}, role: ${_this.role}, onboarding: ${_this.onboarding})';
}


}

/// @nodoc
abstract mixin class $MeProfileResponseCopyWith<$Res>  {
  factory $MeProfileResponseCopyWith(MeProfileResponse value, $Res Function(MeProfileResponse) _then) = _$MeProfileResponseCopyWithImpl;
@useResult
$Res call({
 String userId, String accountId, int accountEpoch, String email, bool emailVerified, String displayName, String role, OnboardingStateView onboarding
});


$OnboardingStateViewCopyWith<$Res> get onboarding;

}
/// @nodoc
class _$MeProfileResponseCopyWithImpl<$Res>
    implements $MeProfileResponseCopyWith<$Res> {
  _$MeProfileResponseCopyWithImpl(this._self, this._then);

  final MeProfileResponse _self;
  final $Res Function(MeProfileResponse) _then;

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? userId = null,Object? accountId = null,Object? accountEpoch = null,Object? email = null,Object? emailVerified = null,Object? displayName = null,Object? role = null,Object? onboarding = null,}) {
  return _then(MeProfileResponse(
userId: null == userId ? _self.userId : userId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,accountEpoch: null == accountEpoch ? _self.accountEpoch : accountEpoch // ignore: cast_nullable_to_non_nullable
as int,email: null == email ? _self.email : email // ignore: cast_nullable_to_non_nullable
as String,emailVerified: null == emailVerified ? _self.emailVerified : emailVerified // ignore: cast_nullable_to_non_nullable
as bool,displayName: null == displayName ? _self.displayName : displayName // ignore: cast_nullable_to_non_nullable
as String,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,onboarding: null == onboarding ? _self.onboarding : onboarding // ignore: cast_nullable_to_non_nullable
as OnboardingStateView,
  ));
}
/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingStateViewCopyWith<$Res> get onboarding {
  
  return $OnboardingStateViewCopyWith<$Res>(_self.onboarding, (value) {
    return _then(_self.copyWith(onboarding: value));
  });
}
}


/// Adds pattern-matching-related methods to [MeProfileResponse].
extension MeProfileResponsePatterns on MeProfileResponse {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _MeProfileResponse value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _MeProfileResponse value)  $default,){
final _that = this;
switch (_that) {
case _MeProfileResponse():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _MeProfileResponse value)?  $default,){
final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String userId,  String accountId,  int accountEpoch,  String email,  bool emailVerified,  String displayName,  String role,  OnboardingStateView onboarding)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that.userId,_that.accountId,_that.accountEpoch,_that.email,_that.emailVerified,_that.displayName,_that.role,_that.onboarding);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String userId,  String accountId,  int accountEpoch,  String email,  bool emailVerified,  String displayName,  String role,  OnboardingStateView onboarding)  $default,) {final _that = this;
switch (_that) {
case _MeProfileResponse():
return $default(_that.userId,_that.accountId,_that.accountEpoch,_that.email,_that.emailVerified,_that.displayName,_that.role,_that.onboarding);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String userId,  String accountId,  int accountEpoch,  String email,  bool emailVerified,  String displayName,  String role,  OnboardingStateView onboarding)?  $default,) {final _that = this;
switch (_that) {
case _MeProfileResponse() when $default != null:
return $default(_that.userId,_that.accountId,_that.accountEpoch,_that.email,_that.emailVerified,_that.displayName,_that.role,_that.onboarding);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _MeProfileResponse implements MeProfileResponse {
  const _MeProfileResponse({required this.userId, required this.accountId, required this.accountEpoch, required this.email, required this.emailVerified, required this.displayName, required this.role, required this.onboarding});
  factory _MeProfileResponse.fromJson(Map<String, dynamic> json) => _$MeProfileResponseFromJson(json);

@override final  String userId;
@override final  String accountId;
@override final  int accountEpoch;
@override final  String email;
@override final  bool emailVerified;
@override final  String displayName;
@override final  String role;
@override final  OnboardingStateView onboarding;

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$MeProfileResponseCopyWith<_MeProfileResponse> get copyWith => __$MeProfileResponseCopyWithImpl<_MeProfileResponse>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$MeProfileResponseToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _MeProfileResponse&&(identical(other.userId, userId) || other.userId == userId)&&(identical(other.accountId, accountId) || other.accountId == accountId)&&(identical(other.accountEpoch, accountEpoch) || other.accountEpoch == accountEpoch)&&(identical(other.email, email) || other.email == email)&&(identical(other.emailVerified, emailVerified) || other.emailVerified == emailVerified)&&(identical(other.displayName, displayName) || other.displayName == displayName)&&(identical(other.role, role) || other.role == role)&&(identical(other.onboarding, onboarding) || other.onboarding == onboarding));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,userId,accountId,accountEpoch,email,emailVerified,displayName,role,onboarding);
}

@override
String toString() {
    return 'MeProfileResponse(userId: $userId, accountId: $accountId, accountEpoch: $accountEpoch, email: $email, emailVerified: $emailVerified, displayName: $displayName, role: $role, onboarding: $onboarding)';
}


}

/// @nodoc
abstract mixin class _$MeProfileResponseCopyWith<$Res> implements $MeProfileResponseCopyWith<$Res> {
  factory _$MeProfileResponseCopyWith(_MeProfileResponse value, $Res Function(_MeProfileResponse) _then) = __$MeProfileResponseCopyWithImpl;
@override @useResult
$Res call({
 String userId, String accountId, int accountEpoch, String email, bool emailVerified, String displayName, String role, OnboardingStateView onboarding
});


@override $OnboardingStateViewCopyWith<$Res> get onboarding;

}
/// @nodoc
class __$MeProfileResponseCopyWithImpl<$Res>
    implements _$MeProfileResponseCopyWith<$Res> {
  __$MeProfileResponseCopyWithImpl(this._self, this._then);

  final _MeProfileResponse _self;
  final $Res Function(_MeProfileResponse) _then;

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? userId = null,Object? accountId = null,Object? accountEpoch = null,Object? email = null,Object? emailVerified = null,Object? displayName = null,Object? role = null,Object? onboarding = null,}) {
  return _then(_MeProfileResponse(
userId: null == userId ? _self.userId : userId // ignore: cast_nullable_to_non_nullable
as String,accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,accountEpoch: null == accountEpoch ? _self.accountEpoch : accountEpoch // ignore: cast_nullable_to_non_nullable
as int,email: null == email ? _self.email : email // ignore: cast_nullable_to_non_nullable
as String,emailVerified: null == emailVerified ? _self.emailVerified : emailVerified // ignore: cast_nullable_to_non_nullable
as bool,displayName: null == displayName ? _self.displayName : displayName // ignore: cast_nullable_to_non_nullable
as String,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,onboarding: null == onboarding ? _self.onboarding : onboarding // ignore: cast_nullable_to_non_nullable
as OnboardingStateView,
  ));
}

/// Create a copy of MeProfileResponse
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$OnboardingStateViewCopyWith<$Res> get onboarding {
  
  return $OnboardingStateViewCopyWith<$Res>(_self.onboarding, (value) {
    return _then(_self.copyWith(onboarding: value));
  });
}
}


/// @nodoc
mixin _$ProfileEducationItem {

 String get id; String get school; String get degree; String? get major; String? get startDate; String? get endDate;
/// Create a copy of ProfileEducationItem
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ProfileEducationItemCopyWith<ProfileEducationItem> get copyWith => _$ProfileEducationItemCopyWithImpl<ProfileEducationItem>(this as ProfileEducationItem, _$identity);

  /// Serializes this ProfileEducationItem to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ProfileEducationItem;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ProfileEducationItem&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.school, _this.school) || other.school == _this.school)&&(identical(other.degree, _this.degree) || other.degree == _this.degree)&&(identical(other.major, _this.major) || other.major == _this.major)&&(identical(other.startDate, _this.startDate) || other.startDate == _this.startDate)&&(identical(other.endDate, _this.endDate) || other.endDate == _this.endDate));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ProfileEducationItem;
  return Object.hash(runtimeType,_this.id,_this.school,_this.degree,_this.major,_this.startDate,_this.endDate);
}

@override
String toString() {
  final _this = this as ProfileEducationItem;
  return 'ProfileEducationItem(id: ${_this.id}, school: ${_this.school}, degree: ${_this.degree}, major: ${_this.major}, startDate: ${_this.startDate}, endDate: ${_this.endDate})';
}


}

/// @nodoc
abstract mixin class $ProfileEducationItemCopyWith<$Res>  {
  factory $ProfileEducationItemCopyWith(ProfileEducationItem value, $Res Function(ProfileEducationItem) _then) = _$ProfileEducationItemCopyWithImpl;
@useResult
$Res call({
 String id, String school, String degree, String? major, String? startDate, String? endDate
});




}
/// @nodoc
class _$ProfileEducationItemCopyWithImpl<$Res>
    implements $ProfileEducationItemCopyWith<$Res> {
  _$ProfileEducationItemCopyWithImpl(this._self, this._then);

  final ProfileEducationItem _self;
  final $Res Function(ProfileEducationItem) _then;

/// Create a copy of ProfileEducationItem
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? school = null,Object? degree = null,Object? major = freezed,Object? startDate = freezed,Object? endDate = freezed,}) {
  return _then(ProfileEducationItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,school: null == school ? _self.school : school // ignore: cast_nullable_to_non_nullable
as String,degree: null == degree ? _self.degree : degree // ignore: cast_nullable_to_non_nullable
as String,major: freezed == major ? _self.major : major // ignore: cast_nullable_to_non_nullable
as String?,startDate: freezed == startDate ? _self.startDate : startDate // ignore: cast_nullable_to_non_nullable
as String?,endDate: freezed == endDate ? _self.endDate : endDate // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [ProfileEducationItem].
extension ProfileEducationItemPatterns on ProfileEducationItem {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ProfileEducationItem value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ProfileEducationItem() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ProfileEducationItem value)  $default,){
final _that = this;
switch (_that) {
case _ProfileEducationItem():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ProfileEducationItem value)?  $default,){
final _that = this;
switch (_that) {
case _ProfileEducationItem() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String school,  String degree,  String? major,  String? startDate,  String? endDate)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ProfileEducationItem() when $default != null:
return $default(_that.id,_that.school,_that.degree,_that.major,_that.startDate,_that.endDate);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String school,  String degree,  String? major,  String? startDate,  String? endDate)  $default,) {final _that = this;
switch (_that) {
case _ProfileEducationItem():
return $default(_that.id,_that.school,_that.degree,_that.major,_that.startDate,_that.endDate);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String school,  String degree,  String? major,  String? startDate,  String? endDate)?  $default,) {final _that = this;
switch (_that) {
case _ProfileEducationItem() when $default != null:
return $default(_that.id,_that.school,_that.degree,_that.major,_that.startDate,_that.endDate);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ProfileEducationItem implements ProfileEducationItem {
  const _ProfileEducationItem({required this.id, required this.school, required this.degree, this.major, this.startDate, this.endDate});
  factory _ProfileEducationItem.fromJson(Map<String, dynamic> json) => _$ProfileEducationItemFromJson(json);

@override final  String id;
@override final  String school;
@override final  String degree;
@override final  String? major;
@override final  String? startDate;
@override final  String? endDate;

/// Create a copy of ProfileEducationItem
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ProfileEducationItemCopyWith<_ProfileEducationItem> get copyWith => __$ProfileEducationItemCopyWithImpl<_ProfileEducationItem>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ProfileEducationItemToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ProfileEducationItem&&(identical(other.id, id) || other.id == id)&&(identical(other.school, school) || other.school == school)&&(identical(other.degree, degree) || other.degree == degree)&&(identical(other.major, major) || other.major == major)&&(identical(other.startDate, startDate) || other.startDate == startDate)&&(identical(other.endDate, endDate) || other.endDate == endDate));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,school,degree,major,startDate,endDate);
}

@override
String toString() {
    return 'ProfileEducationItem(id: $id, school: $school, degree: $degree, major: $major, startDate: $startDate, endDate: $endDate)';
}


}

/// @nodoc
abstract mixin class _$ProfileEducationItemCopyWith<$Res> implements $ProfileEducationItemCopyWith<$Res> {
  factory _$ProfileEducationItemCopyWith(_ProfileEducationItem value, $Res Function(_ProfileEducationItem) _then) = __$ProfileEducationItemCopyWithImpl;
@override @useResult
$Res call({
 String id, String school, String degree, String? major, String? startDate, String? endDate
});




}
/// @nodoc
class __$ProfileEducationItemCopyWithImpl<$Res>
    implements _$ProfileEducationItemCopyWith<$Res> {
  __$ProfileEducationItemCopyWithImpl(this._self, this._then);

  final _ProfileEducationItem _self;
  final $Res Function(_ProfileEducationItem) _then;

/// Create a copy of ProfileEducationItem
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? school = null,Object? degree = null,Object? major = freezed,Object? startDate = freezed,Object? endDate = freezed,}) {
  return _then(_ProfileEducationItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,school: null == school ? _self.school : school // ignore: cast_nullable_to_non_nullable
as String,degree: null == degree ? _self.degree : degree // ignore: cast_nullable_to_non_nullable
as String,major: freezed == major ? _self.major : major // ignore: cast_nullable_to_non_nullable
as String?,startDate: freezed == startDate ? _self.startDate : startDate // ignore: cast_nullable_to_non_nullable
as String?,endDate: freezed == endDate ? _self.endDate : endDate // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$ProfileLinkItem {

 String get id; String get label; String get url;
/// Create a copy of ProfileLinkItem
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ProfileLinkItemCopyWith<ProfileLinkItem> get copyWith => _$ProfileLinkItemCopyWithImpl<ProfileLinkItem>(this as ProfileLinkItem, _$identity);

  /// Serializes this ProfileLinkItem to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ProfileLinkItem;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ProfileLinkItem&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.label, _this.label) || other.label == _this.label)&&(identical(other.url, _this.url) || other.url == _this.url));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ProfileLinkItem;
  return Object.hash(runtimeType,_this.id,_this.label,_this.url);
}

@override
String toString() {
  final _this = this as ProfileLinkItem;
  return 'ProfileLinkItem(id: ${_this.id}, label: ${_this.label}, url: ${_this.url})';
}


}

/// @nodoc
abstract mixin class $ProfileLinkItemCopyWith<$Res>  {
  factory $ProfileLinkItemCopyWith(ProfileLinkItem value, $Res Function(ProfileLinkItem) _then) = _$ProfileLinkItemCopyWithImpl;
@useResult
$Res call({
 String id, String label, String url
});




}
/// @nodoc
class _$ProfileLinkItemCopyWithImpl<$Res>
    implements $ProfileLinkItemCopyWith<$Res> {
  _$ProfileLinkItemCopyWithImpl(this._self, this._then);

  final ProfileLinkItem _self;
  final $Res Function(ProfileLinkItem) _then;

/// Create a copy of ProfileLinkItem
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? label = null,Object? url = null,}) {
  return _then(ProfileLinkItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,url: null == url ? _self.url : url // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [ProfileLinkItem].
extension ProfileLinkItemPatterns on ProfileLinkItem {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ProfileLinkItem value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ProfileLinkItem() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ProfileLinkItem value)  $default,){
final _that = this;
switch (_that) {
case _ProfileLinkItem():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ProfileLinkItem value)?  $default,){
final _that = this;
switch (_that) {
case _ProfileLinkItem() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String label,  String url)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ProfileLinkItem() when $default != null:
return $default(_that.id,_that.label,_that.url);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String label,  String url)  $default,) {final _that = this;
switch (_that) {
case _ProfileLinkItem():
return $default(_that.id,_that.label,_that.url);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String label,  String url)?  $default,) {final _that = this;
switch (_that) {
case _ProfileLinkItem() when $default != null:
return $default(_that.id,_that.label,_that.url);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ProfileLinkItem implements ProfileLinkItem {
  const _ProfileLinkItem({required this.id, required this.label, required this.url});
  factory _ProfileLinkItem.fromJson(Map<String, dynamic> json) => _$ProfileLinkItemFromJson(json);

@override final  String id;
@override final  String label;
@override final  String url;

/// Create a copy of ProfileLinkItem
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ProfileLinkItemCopyWith<_ProfileLinkItem> get copyWith => __$ProfileLinkItemCopyWithImpl<_ProfileLinkItem>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ProfileLinkItemToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ProfileLinkItem&&(identical(other.id, id) || other.id == id)&&(identical(other.label, label) || other.label == label)&&(identical(other.url, url) || other.url == url));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,label,url);
}

@override
String toString() {
    return 'ProfileLinkItem(id: $id, label: $label, url: $url)';
}


}

/// @nodoc
abstract mixin class _$ProfileLinkItemCopyWith<$Res> implements $ProfileLinkItemCopyWith<$Res> {
  factory _$ProfileLinkItemCopyWith(_ProfileLinkItem value, $Res Function(_ProfileLinkItem) _then) = __$ProfileLinkItemCopyWithImpl;
@override @useResult
$Res call({
 String id, String label, String url
});




}
/// @nodoc
class __$ProfileLinkItemCopyWithImpl<$Res>
    implements _$ProfileLinkItemCopyWith<$Res> {
  __$ProfileLinkItemCopyWithImpl(this._self, this._then);

  final _ProfileLinkItem _self;
  final $Res Function(_ProfileLinkItem) _then;

/// Create a copy of ProfileLinkItem
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? label = null,Object? url = null,}) {
  return _then(_ProfileLinkItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,url: null == url ? _self.url : url // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$ProfileBasics {

 String? get fullName; String? get contactEmail; String? get phone; String? get headline; String? get location; String? get summary; List<ProfileEducationItem> get education; List<ProfileLinkItem> get links;
/// Create a copy of ProfileBasics
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ProfileBasicsCopyWith<ProfileBasics> get copyWith => _$ProfileBasicsCopyWithImpl<ProfileBasics>(this as ProfileBasics, _$identity);

  /// Serializes this ProfileBasics to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ProfileBasics;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ProfileBasics&&(identical(other.fullName, _this.fullName) || other.fullName == _this.fullName)&&(identical(other.contactEmail, _this.contactEmail) || other.contactEmail == _this.contactEmail)&&(identical(other.phone, _this.phone) || other.phone == _this.phone)&&(identical(other.headline, _this.headline) || other.headline == _this.headline)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.summary, _this.summary) || other.summary == _this.summary)&&const DeepCollectionEquality().equals(other.education, _this.education)&&const DeepCollectionEquality().equals(other.links, _this.links));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ProfileBasics;
  return Object.hash(runtimeType,_this.fullName,_this.contactEmail,_this.phone,_this.headline,_this.location,_this.summary,const DeepCollectionEquality().hash(_this.education),const DeepCollectionEquality().hash(_this.links));
}

@override
String toString() {
  final _this = this as ProfileBasics;
  return 'ProfileBasics(fullName: ${_this.fullName}, contactEmail: ${_this.contactEmail}, phone: ${_this.phone}, headline: ${_this.headline}, location: ${_this.location}, summary: ${_this.summary}, education: ${_this.education}, links: ${_this.links})';
}


}

/// @nodoc
abstract mixin class $ProfileBasicsCopyWith<$Res>  {
  factory $ProfileBasicsCopyWith(ProfileBasics value, $Res Function(ProfileBasics) _then) = _$ProfileBasicsCopyWithImpl;
@useResult
$Res call({
 String? fullName, String? contactEmail, String? phone, String? headline, String? location, String? summary, List<ProfileEducationItem> education, List<ProfileLinkItem> links
});




}
/// @nodoc
class _$ProfileBasicsCopyWithImpl<$Res>
    implements $ProfileBasicsCopyWith<$Res> {
  _$ProfileBasicsCopyWithImpl(this._self, this._then);

  final ProfileBasics _self;
  final $Res Function(ProfileBasics) _then;

/// Create a copy of ProfileBasics
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? fullName = freezed,Object? contactEmail = freezed,Object? phone = freezed,Object? headline = freezed,Object? location = freezed,Object? summary = freezed,Object? education = null,Object? links = null,}) {
  return _then(ProfileBasics(
fullName: freezed == fullName ? _self.fullName : fullName // ignore: cast_nullable_to_non_nullable
as String?,contactEmail: freezed == contactEmail ? _self.contactEmail : contactEmail // ignore: cast_nullable_to_non_nullable
as String?,phone: freezed == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String?,headline: freezed == headline ? _self.headline : headline // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,education: null == education ? _self.education : education // ignore: cast_nullable_to_non_nullable
as List<ProfileEducationItem>,links: null == links ? _self.links : links // ignore: cast_nullable_to_non_nullable
as List<ProfileLinkItem>,
  ));
}

}


/// Adds pattern-matching-related methods to [ProfileBasics].
extension ProfileBasicsPatterns on ProfileBasics {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ProfileBasics value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ProfileBasics() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ProfileBasics value)  $default,){
final _that = this;
switch (_that) {
case _ProfileBasics():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ProfileBasics value)?  $default,){
final _that = this;
switch (_that) {
case _ProfileBasics() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? fullName,  String? contactEmail,  String? phone,  String? headline,  String? location,  String? summary,  List<ProfileEducationItem> education,  List<ProfileLinkItem> links)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ProfileBasics() when $default != null:
return $default(_that.fullName,_that.contactEmail,_that.phone,_that.headline,_that.location,_that.summary,_that.education,_that.links);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? fullName,  String? contactEmail,  String? phone,  String? headline,  String? location,  String? summary,  List<ProfileEducationItem> education,  List<ProfileLinkItem> links)  $default,) {final _that = this;
switch (_that) {
case _ProfileBasics():
return $default(_that.fullName,_that.contactEmail,_that.phone,_that.headline,_that.location,_that.summary,_that.education,_that.links);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? fullName,  String? contactEmail,  String? phone,  String? headline,  String? location,  String? summary,  List<ProfileEducationItem> education,  List<ProfileLinkItem> links)?  $default,) {final _that = this;
switch (_that) {
case _ProfileBasics() when $default != null:
return $default(_that.fullName,_that.contactEmail,_that.phone,_that.headline,_that.location,_that.summary,_that.education,_that.links);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _ProfileBasics implements ProfileBasics {
  const _ProfileBasics({this.fullName, this.contactEmail, this.phone, this.headline, this.location, this.summary,  List<ProfileEducationItem> education = const <ProfileEducationItem>[],  List<ProfileLinkItem> links = const <ProfileLinkItem>[]}): _education = education,_links = links;
  factory _ProfileBasics.fromJson(Map<String, dynamic> json) => _$ProfileBasicsFromJson(json);

@override final  String? fullName;
@override final  String? contactEmail;
@override final  String? phone;
@override final  String? headline;
@override final  String? location;
@override final  String? summary;
 final  List<ProfileEducationItem> _education;
@override@JsonKey() List<ProfileEducationItem> get education {
  if (_education is EqualUnmodifiableListView) return _education;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_education);
}

 final  List<ProfileLinkItem> _links;
@override@JsonKey() List<ProfileLinkItem> get links {
  if (_links is EqualUnmodifiableListView) return _links;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_links);
}


/// Create a copy of ProfileBasics
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ProfileBasicsCopyWith<_ProfileBasics> get copyWith => __$ProfileBasicsCopyWithImpl<_ProfileBasics>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ProfileBasicsToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ProfileBasics&&(identical(other.fullName, fullName) || other.fullName == fullName)&&(identical(other.contactEmail, contactEmail) || other.contactEmail == contactEmail)&&(identical(other.phone, phone) || other.phone == phone)&&(identical(other.headline, headline) || other.headline == headline)&&(identical(other.location, location) || other.location == location)&&(identical(other.summary, summary) || other.summary == summary)&&const DeepCollectionEquality().equals(other.education, _education)&&const DeepCollectionEquality().equals(other.links, _links));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,fullName,contactEmail,phone,headline,location,summary,const DeepCollectionEquality().hash(_education),const DeepCollectionEquality().hash(_links));
}

@override
String toString() {
    return 'ProfileBasics(fullName: $fullName, contactEmail: $contactEmail, phone: $phone, headline: $headline, location: $location, summary: $summary, education: $education, links: $links)';
}


}

/// @nodoc
abstract mixin class _$ProfileBasicsCopyWith<$Res> implements $ProfileBasicsCopyWith<$Res> {
  factory _$ProfileBasicsCopyWith(_ProfileBasics value, $Res Function(_ProfileBasics) _then) = __$ProfileBasicsCopyWithImpl;
@override @useResult
$Res call({
 String? fullName, String? contactEmail, String? phone, String? headline, String? location, String? summary, List<ProfileEducationItem> education, List<ProfileLinkItem> links
});




}
/// @nodoc
class __$ProfileBasicsCopyWithImpl<$Res>
    implements _$ProfileBasicsCopyWith<$Res> {
  __$ProfileBasicsCopyWithImpl(this._self, this._then);

  final _ProfileBasics _self;
  final $Res Function(_ProfileBasics) _then;

/// Create a copy of ProfileBasics
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? fullName = freezed,Object? contactEmail = freezed,Object? phone = freezed,Object? headline = freezed,Object? location = freezed,Object? summary = freezed,Object? education = null,Object? links = null,}) {
  return _then(_ProfileBasics(
fullName: freezed == fullName ? _self.fullName : fullName // ignore: cast_nullable_to_non_nullable
as String?,contactEmail: freezed == contactEmail ? _self.contactEmail : contactEmail // ignore: cast_nullable_to_non_nullable
as String?,phone: freezed == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String?,headline: freezed == headline ? _self.headline : headline // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,education: null == education ? _self._education : education // ignore: cast_nullable_to_non_nullable
as List<ProfileEducationItem>,links: null == links ? _self._links : links // ignore: cast_nullable_to_non_nullable
as List<ProfileLinkItem>,
  ));
}


}


/// @nodoc
mixin _$CareerGoal {

 String? get targetRole;@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? get level; List<String> get preferredLocations;@JsonKey(unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode> get workModes;
/// Create a copy of CareerGoal
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CareerGoalCopyWith<CareerGoal> get copyWith => _$CareerGoalCopyWithImpl<CareerGoal>(this as CareerGoal, _$identity);

  /// Serializes this CareerGoal to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CareerGoal;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CareerGoal&&(identical(other.targetRole, _this.targetRole) || other.targetRole == _this.targetRole)&&(identical(other.level, _this.level) || other.level == _this.level)&&const DeepCollectionEquality().equals(other.preferredLocations, _this.preferredLocations)&&const DeepCollectionEquality().equals(other.workModes, _this.workModes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CareerGoal;
  return Object.hash(runtimeType,_this.targetRole,_this.level,const DeepCollectionEquality().hash(_this.preferredLocations),const DeepCollectionEquality().hash(_this.workModes));
}

@override
String toString() {
  final _this = this as CareerGoal;
  return 'CareerGoal(targetRole: ${_this.targetRole}, level: ${_this.level}, preferredLocations: ${_this.preferredLocations}, workModes: ${_this.workModes})';
}


}

/// @nodoc
abstract mixin class $CareerGoalCopyWith<$Res>  {
  factory $CareerGoalCopyWith(CareerGoal value, $Res Function(CareerGoal) _then) = _$CareerGoalCopyWithImpl;
@useResult
$Res call({
 String? targetRole,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, List<String> preferredLocations,@JsonKey(unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode> workModes
});




}
/// @nodoc
class _$CareerGoalCopyWithImpl<$Res>
    implements $CareerGoalCopyWith<$Res> {
  _$CareerGoalCopyWithImpl(this._self, this._then);

  final CareerGoal _self;
  final $Res Function(CareerGoal) _then;

/// Create a copy of CareerGoal
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? targetRole = freezed,Object? level = freezed,Object? preferredLocations = null,Object? workModes = null,}) {
  return _then(CareerGoal(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredLocations: null == preferredLocations ? _self.preferredLocations : preferredLocations // ignore: cast_nullable_to_non_nullable
as List<String>,workModes: null == workModes ? _self.workModes : workModes // ignore: cast_nullable_to_non_nullable
as List<ContractWorkMode>,
  ));
}

}


/// Adds pattern-matching-related methods to [CareerGoal].
extension CareerGoalPatterns on CareerGoal {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CareerGoal value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CareerGoal() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CareerGoal value)  $default,){
final _that = this;
switch (_that) {
case _CareerGoal():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CareerGoal value)?  $default,){
final _that = this;
switch (_that) {
case _CareerGoal() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  List<String> preferredLocations, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode> workModes)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CareerGoal() when $default != null:
return $default(_that.targetRole,_that.level,_that.preferredLocations,_that.workModes);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  List<String> preferredLocations, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode> workModes)  $default,) {final _that = this;
switch (_that) {
case _CareerGoal():
return $default(_that.targetRole,_that.level,_that.preferredLocations,_that.workModes);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String? targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown)  CareerLevel? level,  List<String> preferredLocations, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode> workModes)?  $default,) {final _that = this;
switch (_that) {
case _CareerGoal() when $default != null:
return $default(_that.targetRole,_that.level,_that.preferredLocations,_that.workModes);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CareerGoal implements CareerGoal {
  const _CareerGoal({this.targetRole, @JsonKey(unknownEnumValue: CareerLevel.unknown) this.level,  List<String> preferredLocations = const <String>[], @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode> workModes = const <ContractWorkMode>[]}): _preferredLocations = preferredLocations,_workModes = workModes;
  factory _CareerGoal.fromJson(Map<String, dynamic> json) => _$CareerGoalFromJson(json);

@override final  String? targetRole;
@override@JsonKey(unknownEnumValue: CareerLevel.unknown) final  CareerLevel? level;
 final  List<String> _preferredLocations;
@override@JsonKey() List<String> get preferredLocations {
  if (_preferredLocations is EqualUnmodifiableListView) return _preferredLocations;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_preferredLocations);
}

 final  List<ContractWorkMode> _workModes;
@override@JsonKey(unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode> get workModes {
  if (_workModes is EqualUnmodifiableListView) return _workModes;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_workModes);
}


/// Create a copy of CareerGoal
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CareerGoalCopyWith<_CareerGoal> get copyWith => __$CareerGoalCopyWithImpl<_CareerGoal>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CareerGoalToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CareerGoal&&(identical(other.targetRole, targetRole) || other.targetRole == targetRole)&&(identical(other.level, level) || other.level == level)&&const DeepCollectionEquality().equals(other.preferredLocations, _preferredLocations)&&const DeepCollectionEquality().equals(other.workModes, _workModes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,targetRole,level,const DeepCollectionEquality().hash(_preferredLocations),const DeepCollectionEquality().hash(_workModes));
}

@override
String toString() {
    return 'CareerGoal(targetRole: $targetRole, level: $level, preferredLocations: $preferredLocations, workModes: $workModes)';
}


}

/// @nodoc
abstract mixin class _$CareerGoalCopyWith<$Res> implements $CareerGoalCopyWith<$Res> {
  factory _$CareerGoalCopyWith(_CareerGoal value, $Res Function(_CareerGoal) _then) = __$CareerGoalCopyWithImpl;
@override @useResult
$Res call({
 String? targetRole,@JsonKey(unknownEnumValue: CareerLevel.unknown) CareerLevel? level, List<String> preferredLocations,@JsonKey(unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode> workModes
});




}
/// @nodoc
class __$CareerGoalCopyWithImpl<$Res>
    implements _$CareerGoalCopyWith<$Res> {
  __$CareerGoalCopyWithImpl(this._self, this._then);

  final _CareerGoal _self;
  final $Res Function(_CareerGoal) _then;

/// Create a copy of CareerGoal
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? targetRole = freezed,Object? level = freezed,Object? preferredLocations = null,Object? workModes = null,}) {
  return _then(_CareerGoal(
targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredLocations: null == preferredLocations ? _self._preferredLocations : preferredLocations // ignore: cast_nullable_to_non_nullable
as List<String>,workModes: null == workModes ? _self._workModes : workModes // ignore: cast_nullable_to_non_nullable
as List<ContractWorkMode>,
  ));
}


}


/// @nodoc
mixin _$ProfileSkillItem {

 String get id; String get name;@JsonKey(unknownEnumValue: ContractSkillProficiency.unknown) ContractSkillProficiency get proficiency; List<String> get evidenceIds;
/// Create a copy of ProfileSkillItem
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ProfileSkillItemCopyWith<ProfileSkillItem> get copyWith => _$ProfileSkillItemCopyWithImpl<ProfileSkillItem>(this as ProfileSkillItem, _$identity);

  /// Serializes this ProfileSkillItem to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ProfileSkillItem;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ProfileSkillItem&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.name, _this.name) || other.name == _this.name)&&(identical(other.proficiency, _this.proficiency) || other.proficiency == _this.proficiency)&&const DeepCollectionEquality().equals(other.evidenceIds, _this.evidenceIds));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ProfileSkillItem;
  return Object.hash(runtimeType,_this.id,_this.name,_this.proficiency,const DeepCollectionEquality().hash(_this.evidenceIds));
}

@override
String toString() {
  final _this = this as ProfileSkillItem;
  return 'ProfileSkillItem(id: ${_this.id}, name: ${_this.name}, proficiency: ${_this.proficiency}, evidenceIds: ${_this.evidenceIds})';
}


}

/// @nodoc
abstract mixin class $ProfileSkillItemCopyWith<$Res>  {
  factory $ProfileSkillItemCopyWith(ProfileSkillItem value, $Res Function(ProfileSkillItem) _then) = _$ProfileSkillItemCopyWithImpl;
@useResult
$Res call({
 String id, String name,@JsonKey(unknownEnumValue: ContractSkillProficiency.unknown) ContractSkillProficiency proficiency, List<String> evidenceIds
});




}
/// @nodoc
class _$ProfileSkillItemCopyWithImpl<$Res>
    implements $ProfileSkillItemCopyWith<$Res> {
  _$ProfileSkillItemCopyWithImpl(this._self, this._then);

  final ProfileSkillItem _self;
  final $Res Function(ProfileSkillItem) _then;

/// Create a copy of ProfileSkillItem
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? name = null,Object? proficiency = null,Object? evidenceIds = null,}) {
  return _then(ProfileSkillItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,proficiency: null == proficiency ? _self.proficiency : proficiency // ignore: cast_nullable_to_non_nullable
as ContractSkillProficiency,evidenceIds: null == evidenceIds ? _self.evidenceIds : evidenceIds // ignore: cast_nullable_to_non_nullable
as List<String>,
  ));
}

}


/// Adds pattern-matching-related methods to [ProfileSkillItem].
extension ProfileSkillItemPatterns on ProfileSkillItem {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ProfileSkillItem value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ProfileSkillItem() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ProfileSkillItem value)  $default,){
final _that = this;
switch (_that) {
case _ProfileSkillItem():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ProfileSkillItem value)?  $default,){
final _that = this;
switch (_that) {
case _ProfileSkillItem() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String name, @JsonKey(unknownEnumValue: ContractSkillProficiency.unknown)  ContractSkillProficiency proficiency,  List<String> evidenceIds)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ProfileSkillItem() when $default != null:
return $default(_that.id,_that.name,_that.proficiency,_that.evidenceIds);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String name, @JsonKey(unknownEnumValue: ContractSkillProficiency.unknown)  ContractSkillProficiency proficiency,  List<String> evidenceIds)  $default,) {final _that = this;
switch (_that) {
case _ProfileSkillItem():
return $default(_that.id,_that.name,_that.proficiency,_that.evidenceIds);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String name, @JsonKey(unknownEnumValue: ContractSkillProficiency.unknown)  ContractSkillProficiency proficiency,  List<String> evidenceIds)?  $default,) {final _that = this;
switch (_that) {
case _ProfileSkillItem() when $default != null:
return $default(_that.id,_that.name,_that.proficiency,_that.evidenceIds);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ProfileSkillItem implements ProfileSkillItem {
  const _ProfileSkillItem({required this.id, required this.name, @JsonKey(unknownEnumValue: ContractSkillProficiency.unknown) this.proficiency = ContractSkillProficiency.unknown,  List<String> evidenceIds = const <String>[]}): _evidenceIds = evidenceIds;
  factory _ProfileSkillItem.fromJson(Map<String, dynamic> json) => _$ProfileSkillItemFromJson(json);

@override final  String id;
@override final  String name;
@override@JsonKey(unknownEnumValue: ContractSkillProficiency.unknown) final  ContractSkillProficiency proficiency;
 final  List<String> _evidenceIds;
@override@JsonKey() List<String> get evidenceIds {
  if (_evidenceIds is EqualUnmodifiableListView) return _evidenceIds;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_evidenceIds);
}


/// Create a copy of ProfileSkillItem
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ProfileSkillItemCopyWith<_ProfileSkillItem> get copyWith => __$ProfileSkillItemCopyWithImpl<_ProfileSkillItem>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ProfileSkillItemToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ProfileSkillItem&&(identical(other.id, id) || other.id == id)&&(identical(other.name, name) || other.name == name)&&(identical(other.proficiency, proficiency) || other.proficiency == proficiency)&&const DeepCollectionEquality().equals(other.evidenceIds, _evidenceIds));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,name,proficiency,const DeepCollectionEquality().hash(_evidenceIds));
}

@override
String toString() {
    return 'ProfileSkillItem(id: $id, name: $name, proficiency: $proficiency, evidenceIds: $evidenceIds)';
}


}

/// @nodoc
abstract mixin class _$ProfileSkillItemCopyWith<$Res> implements $ProfileSkillItemCopyWith<$Res> {
  factory _$ProfileSkillItemCopyWith(_ProfileSkillItem value, $Res Function(_ProfileSkillItem) _then) = __$ProfileSkillItemCopyWithImpl;
@override @useResult
$Res call({
 String id, String name,@JsonKey(unknownEnumValue: ContractSkillProficiency.unknown) ContractSkillProficiency proficiency, List<String> evidenceIds
});




}
/// @nodoc
class __$ProfileSkillItemCopyWithImpl<$Res>
    implements _$ProfileSkillItemCopyWith<$Res> {
  __$ProfileSkillItemCopyWithImpl(this._self, this._then);

  final _ProfileSkillItem _self;
  final $Res Function(_ProfileSkillItem) _then;

/// Create a copy of ProfileSkillItem
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? name = null,Object? proficiency = null,Object? evidenceIds = null,}) {
  return _then(_ProfileSkillItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,name: null == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String,proficiency: null == proficiency ? _self.proficiency : proficiency // ignore: cast_nullable_to_non_nullable
as ContractSkillProficiency,evidenceIds: null == evidenceIds ? _self._evidenceIds : evidenceIds // ignore: cast_nullable_to_non_nullable
as List<String>,
  ));
}


}


/// @nodoc
mixin _$ProfileProjectItem {

 String get id; String get title; String get role; String get contribution; List<String> get technologies; String? get repoUrl; String? get demoUrl; String? get startDate; String? get endDate;
/// Create a copy of ProfileProjectItem
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ProfileProjectItemCopyWith<ProfileProjectItem> get copyWith => _$ProfileProjectItemCopyWithImpl<ProfileProjectItem>(this as ProfileProjectItem, _$identity);

  /// Serializes this ProfileProjectItem to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ProfileProjectItem;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ProfileProjectItem&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.role, _this.role) || other.role == _this.role)&&(identical(other.contribution, _this.contribution) || other.contribution == _this.contribution)&&const DeepCollectionEquality().equals(other.technologies, _this.technologies)&&(identical(other.repoUrl, _this.repoUrl) || other.repoUrl == _this.repoUrl)&&(identical(other.demoUrl, _this.demoUrl) || other.demoUrl == _this.demoUrl)&&(identical(other.startDate, _this.startDate) || other.startDate == _this.startDate)&&(identical(other.endDate, _this.endDate) || other.endDate == _this.endDate));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ProfileProjectItem;
  return Object.hash(runtimeType,_this.id,_this.title,_this.role,_this.contribution,const DeepCollectionEquality().hash(_this.technologies),_this.repoUrl,_this.demoUrl,_this.startDate,_this.endDate);
}

@override
String toString() {
  final _this = this as ProfileProjectItem;
  return 'ProfileProjectItem(id: ${_this.id}, title: ${_this.title}, role: ${_this.role}, contribution: ${_this.contribution}, technologies: ${_this.technologies}, repoUrl: ${_this.repoUrl}, demoUrl: ${_this.demoUrl}, startDate: ${_this.startDate}, endDate: ${_this.endDate})';
}


}

/// @nodoc
abstract mixin class $ProfileProjectItemCopyWith<$Res>  {
  factory $ProfileProjectItemCopyWith(ProfileProjectItem value, $Res Function(ProfileProjectItem) _then) = _$ProfileProjectItemCopyWithImpl;
@useResult
$Res call({
 String id, String title, String role, String contribution, List<String> technologies, String? repoUrl, String? demoUrl, String? startDate, String? endDate
});




}
/// @nodoc
class _$ProfileProjectItemCopyWithImpl<$Res>
    implements $ProfileProjectItemCopyWith<$Res> {
  _$ProfileProjectItemCopyWithImpl(this._self, this._then);

  final ProfileProjectItem _self;
  final $Res Function(ProfileProjectItem) _then;

/// Create a copy of ProfileProjectItem
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? title = null,Object? role = null,Object? contribution = null,Object? technologies = null,Object? repoUrl = freezed,Object? demoUrl = freezed,Object? startDate = freezed,Object? endDate = freezed,}) {
  return _then(ProfileProjectItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,contribution: null == contribution ? _self.contribution : contribution // ignore: cast_nullable_to_non_nullable
as String,technologies: null == technologies ? _self.technologies : technologies // ignore: cast_nullable_to_non_nullable
as List<String>,repoUrl: freezed == repoUrl ? _self.repoUrl : repoUrl // ignore: cast_nullable_to_non_nullable
as String?,demoUrl: freezed == demoUrl ? _self.demoUrl : demoUrl // ignore: cast_nullable_to_non_nullable
as String?,startDate: freezed == startDate ? _self.startDate : startDate // ignore: cast_nullable_to_non_nullable
as String?,endDate: freezed == endDate ? _self.endDate : endDate // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [ProfileProjectItem].
extension ProfileProjectItemPatterns on ProfileProjectItem {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ProfileProjectItem value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ProfileProjectItem() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ProfileProjectItem value)  $default,){
final _that = this;
switch (_that) {
case _ProfileProjectItem():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ProfileProjectItem value)?  $default,){
final _that = this;
switch (_that) {
case _ProfileProjectItem() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String title,  String role,  String contribution,  List<String> technologies,  String? repoUrl,  String? demoUrl,  String? startDate,  String? endDate)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ProfileProjectItem() when $default != null:
return $default(_that.id,_that.title,_that.role,_that.contribution,_that.technologies,_that.repoUrl,_that.demoUrl,_that.startDate,_that.endDate);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String title,  String role,  String contribution,  List<String> technologies,  String? repoUrl,  String? demoUrl,  String? startDate,  String? endDate)  $default,) {final _that = this;
switch (_that) {
case _ProfileProjectItem():
return $default(_that.id,_that.title,_that.role,_that.contribution,_that.technologies,_that.repoUrl,_that.demoUrl,_that.startDate,_that.endDate);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String title,  String role,  String contribution,  List<String> technologies,  String? repoUrl,  String? demoUrl,  String? startDate,  String? endDate)?  $default,) {final _that = this;
switch (_that) {
case _ProfileProjectItem() when $default != null:
return $default(_that.id,_that.title,_that.role,_that.contribution,_that.technologies,_that.repoUrl,_that.demoUrl,_that.startDate,_that.endDate);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ProfileProjectItem implements ProfileProjectItem {
  const _ProfileProjectItem({required this.id, required this.title, required this.role, required this.contribution,  List<String> technologies = const <String>[], this.repoUrl, this.demoUrl, this.startDate, this.endDate}): _technologies = technologies;
  factory _ProfileProjectItem.fromJson(Map<String, dynamic> json) => _$ProfileProjectItemFromJson(json);

@override final  String id;
@override final  String title;
@override final  String role;
@override final  String contribution;
 final  List<String> _technologies;
@override@JsonKey() List<String> get technologies {
  if (_technologies is EqualUnmodifiableListView) return _technologies;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_technologies);
}

@override final  String? repoUrl;
@override final  String? demoUrl;
@override final  String? startDate;
@override final  String? endDate;

/// Create a copy of ProfileProjectItem
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ProfileProjectItemCopyWith<_ProfileProjectItem> get copyWith => __$ProfileProjectItemCopyWithImpl<_ProfileProjectItem>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ProfileProjectItemToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ProfileProjectItem&&(identical(other.id, id) || other.id == id)&&(identical(other.title, title) || other.title == title)&&(identical(other.role, role) || other.role == role)&&(identical(other.contribution, contribution) || other.contribution == contribution)&&const DeepCollectionEquality().equals(other.technologies, _technologies)&&(identical(other.repoUrl, repoUrl) || other.repoUrl == repoUrl)&&(identical(other.demoUrl, demoUrl) || other.demoUrl == demoUrl)&&(identical(other.startDate, startDate) || other.startDate == startDate)&&(identical(other.endDate, endDate) || other.endDate == endDate));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,title,role,contribution,const DeepCollectionEquality().hash(_technologies),repoUrl,demoUrl,startDate,endDate);
}

@override
String toString() {
    return 'ProfileProjectItem(id: $id, title: $title, role: $role, contribution: $contribution, technologies: $technologies, repoUrl: $repoUrl, demoUrl: $demoUrl, startDate: $startDate, endDate: $endDate)';
}


}

/// @nodoc
abstract mixin class _$ProfileProjectItemCopyWith<$Res> implements $ProfileProjectItemCopyWith<$Res> {
  factory _$ProfileProjectItemCopyWith(_ProfileProjectItem value, $Res Function(_ProfileProjectItem) _then) = __$ProfileProjectItemCopyWithImpl;
@override @useResult
$Res call({
 String id, String title, String role, String contribution, List<String> technologies, String? repoUrl, String? demoUrl, String? startDate, String? endDate
});




}
/// @nodoc
class __$ProfileProjectItemCopyWithImpl<$Res>
    implements _$ProfileProjectItemCopyWith<$Res> {
  __$ProfileProjectItemCopyWithImpl(this._self, this._then);

  final _ProfileProjectItem _self;
  final $Res Function(_ProfileProjectItem) _then;

/// Create a copy of ProfileProjectItem
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? title = null,Object? role = null,Object? contribution = null,Object? technologies = null,Object? repoUrl = freezed,Object? demoUrl = freezed,Object? startDate = freezed,Object? endDate = freezed,}) {
  return _then(_ProfileProjectItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,role: null == role ? _self.role : role // ignore: cast_nullable_to_non_nullable
as String,contribution: null == contribution ? _self.contribution : contribution // ignore: cast_nullable_to_non_nullable
as String,technologies: null == technologies ? _self._technologies : technologies // ignore: cast_nullable_to_non_nullable
as List<String>,repoUrl: freezed == repoUrl ? _self.repoUrl : repoUrl // ignore: cast_nullable_to_non_nullable
as String?,demoUrl: freezed == demoUrl ? _self.demoUrl : demoUrl // ignore: cast_nullable_to_non_nullable
as String?,startDate: freezed == startDate ? _self.startDate : startDate // ignore: cast_nullable_to_non_nullable
as String?,endDate: freezed == endDate ? _self.endDate : endDate // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$ProfileExperienceItem {

 String get id; String get company; String get title; String get achievements; List<String> get technologies; String? get startDate; String? get endDate;
/// Create a copy of ProfileExperienceItem
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ProfileExperienceItemCopyWith<ProfileExperienceItem> get copyWith => _$ProfileExperienceItemCopyWithImpl<ProfileExperienceItem>(this as ProfileExperienceItem, _$identity);

  /// Serializes this ProfileExperienceItem to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ProfileExperienceItem;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ProfileExperienceItem&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.company, _this.company) || other.company == _this.company)&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.achievements, _this.achievements) || other.achievements == _this.achievements)&&const DeepCollectionEquality().equals(other.technologies, _this.technologies)&&(identical(other.startDate, _this.startDate) || other.startDate == _this.startDate)&&(identical(other.endDate, _this.endDate) || other.endDate == _this.endDate));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ProfileExperienceItem;
  return Object.hash(runtimeType,_this.id,_this.company,_this.title,_this.achievements,const DeepCollectionEquality().hash(_this.technologies),_this.startDate,_this.endDate);
}

@override
String toString() {
  final _this = this as ProfileExperienceItem;
  return 'ProfileExperienceItem(id: ${_this.id}, company: ${_this.company}, title: ${_this.title}, achievements: ${_this.achievements}, technologies: ${_this.technologies}, startDate: ${_this.startDate}, endDate: ${_this.endDate})';
}


}

/// @nodoc
abstract mixin class $ProfileExperienceItemCopyWith<$Res>  {
  factory $ProfileExperienceItemCopyWith(ProfileExperienceItem value, $Res Function(ProfileExperienceItem) _then) = _$ProfileExperienceItemCopyWithImpl;
@useResult
$Res call({
 String id, String company, String title, String achievements, List<String> technologies, String? startDate, String? endDate
});




}
/// @nodoc
class _$ProfileExperienceItemCopyWithImpl<$Res>
    implements $ProfileExperienceItemCopyWith<$Res> {
  _$ProfileExperienceItemCopyWithImpl(this._self, this._then);

  final ProfileExperienceItem _self;
  final $Res Function(ProfileExperienceItem) _then;

/// Create a copy of ProfileExperienceItem
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? company = null,Object? title = null,Object? achievements = null,Object? technologies = null,Object? startDate = freezed,Object? endDate = freezed,}) {
  return _then(ProfileExperienceItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,company: null == company ? _self.company : company // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,achievements: null == achievements ? _self.achievements : achievements // ignore: cast_nullable_to_non_nullable
as String,technologies: null == technologies ? _self.technologies : technologies // ignore: cast_nullable_to_non_nullable
as List<String>,startDate: freezed == startDate ? _self.startDate : startDate // ignore: cast_nullable_to_non_nullable
as String?,endDate: freezed == endDate ? _self.endDate : endDate // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [ProfileExperienceItem].
extension ProfileExperienceItemPatterns on ProfileExperienceItem {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ProfileExperienceItem value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ProfileExperienceItem() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ProfileExperienceItem value)  $default,){
final _that = this;
switch (_that) {
case _ProfileExperienceItem():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ProfileExperienceItem value)?  $default,){
final _that = this;
switch (_that) {
case _ProfileExperienceItem() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String company,  String title,  String achievements,  List<String> technologies,  String? startDate,  String? endDate)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ProfileExperienceItem() when $default != null:
return $default(_that.id,_that.company,_that.title,_that.achievements,_that.technologies,_that.startDate,_that.endDate);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String company,  String title,  String achievements,  List<String> technologies,  String? startDate,  String? endDate)  $default,) {final _that = this;
switch (_that) {
case _ProfileExperienceItem():
return $default(_that.id,_that.company,_that.title,_that.achievements,_that.technologies,_that.startDate,_that.endDate);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String company,  String title,  String achievements,  List<String> technologies,  String? startDate,  String? endDate)?  $default,) {final _that = this;
switch (_that) {
case _ProfileExperienceItem() when $default != null:
return $default(_that.id,_that.company,_that.title,_that.achievements,_that.technologies,_that.startDate,_that.endDate);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ProfileExperienceItem implements ProfileExperienceItem {
  const _ProfileExperienceItem({required this.id, required this.company, required this.title, required this.achievements,  List<String> technologies = const <String>[], this.startDate, this.endDate}): _technologies = technologies;
  factory _ProfileExperienceItem.fromJson(Map<String, dynamic> json) => _$ProfileExperienceItemFromJson(json);

@override final  String id;
@override final  String company;
@override final  String title;
@override final  String achievements;
 final  List<String> _technologies;
@override@JsonKey() List<String> get technologies {
  if (_technologies is EqualUnmodifiableListView) return _technologies;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_technologies);
}

@override final  String? startDate;
@override final  String? endDate;

/// Create a copy of ProfileExperienceItem
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ProfileExperienceItemCopyWith<_ProfileExperienceItem> get copyWith => __$ProfileExperienceItemCopyWithImpl<_ProfileExperienceItem>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ProfileExperienceItemToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ProfileExperienceItem&&(identical(other.id, id) || other.id == id)&&(identical(other.company, company) || other.company == company)&&(identical(other.title, title) || other.title == title)&&(identical(other.achievements, achievements) || other.achievements == achievements)&&const DeepCollectionEquality().equals(other.technologies, _technologies)&&(identical(other.startDate, startDate) || other.startDate == startDate)&&(identical(other.endDate, endDate) || other.endDate == endDate));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,company,title,achievements,const DeepCollectionEquality().hash(_technologies),startDate,endDate);
}

@override
String toString() {
    return 'ProfileExperienceItem(id: $id, company: $company, title: $title, achievements: $achievements, technologies: $technologies, startDate: $startDate, endDate: $endDate)';
}


}

/// @nodoc
abstract mixin class _$ProfileExperienceItemCopyWith<$Res> implements $ProfileExperienceItemCopyWith<$Res> {
  factory _$ProfileExperienceItemCopyWith(_ProfileExperienceItem value, $Res Function(_ProfileExperienceItem) _then) = __$ProfileExperienceItemCopyWithImpl;
@override @useResult
$Res call({
 String id, String company, String title, String achievements, List<String> technologies, String? startDate, String? endDate
});




}
/// @nodoc
class __$ProfileExperienceItemCopyWithImpl<$Res>
    implements _$ProfileExperienceItemCopyWith<$Res> {
  __$ProfileExperienceItemCopyWithImpl(this._self, this._then);

  final _ProfileExperienceItem _self;
  final $Res Function(_ProfileExperienceItem) _then;

/// Create a copy of ProfileExperienceItem
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? company = null,Object? title = null,Object? achievements = null,Object? technologies = null,Object? startDate = freezed,Object? endDate = freezed,}) {
  return _then(_ProfileExperienceItem(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,company: null == company ? _self.company : company // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,achievements: null == achievements ? _self.achievements : achievements // ignore: cast_nullable_to_non_nullable
as String,technologies: null == technologies ? _self._technologies : technologies // ignore: cast_nullable_to_non_nullable
as List<String>,startDate: freezed == startDate ? _self.startDate : startDate // ignore: cast_nullable_to_non_nullable
as String?,endDate: freezed == endDate ? _self.endDate : endDate // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$ProfileCompleteness {

 int get percent;@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> get completedKeys;@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> get missingKeys;
/// Create a copy of ProfileCompleteness
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$ProfileCompletenessCopyWith<ProfileCompleteness> get copyWith => _$ProfileCompletenessCopyWithImpl<ProfileCompleteness>(this as ProfileCompleteness, _$identity);

  /// Serializes this ProfileCompleteness to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as ProfileCompleteness;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is ProfileCompleteness&&(identical(other.percent, _this.percent) || other.percent == _this.percent)&&const DeepCollectionEquality().equals(other.completedKeys, _this.completedKeys)&&const DeepCollectionEquality().equals(other.missingKeys, _this.missingKeys));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as ProfileCompleteness;
  return Object.hash(runtimeType,_this.percent,const DeepCollectionEquality().hash(_this.completedKeys),const DeepCollectionEquality().hash(_this.missingKeys));
}

@override
String toString() {
  final _this = this as ProfileCompleteness;
  return 'ProfileCompleteness(percent: ${_this.percent}, completedKeys: ${_this.completedKeys}, missingKeys: ${_this.missingKeys})';
}


}

/// @nodoc
abstract mixin class $ProfileCompletenessCopyWith<$Res>  {
  factory $ProfileCompletenessCopyWith(ProfileCompleteness value, $Res Function(ProfileCompleteness) _then) = _$ProfileCompletenessCopyWithImpl;
@useResult
$Res call({
 int percent,@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> completedKeys,@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> missingKeys
});




}
/// @nodoc
class _$ProfileCompletenessCopyWithImpl<$Res>
    implements $ProfileCompletenessCopyWith<$Res> {
  _$ProfileCompletenessCopyWithImpl(this._self, this._then);

  final ProfileCompleteness _self;
  final $Res Function(ProfileCompleteness) _then;

/// Create a copy of ProfileCompleteness
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? percent = null,Object? completedKeys = null,Object? missingKeys = null,}) {
  return _then(ProfileCompleteness(
percent: null == percent ? _self.percent : percent // ignore: cast_nullable_to_non_nullable
as int,completedKeys: null == completedKeys ? _self.completedKeys : completedKeys // ignore: cast_nullable_to_non_nullable
as List<ContractProfileCompletenessKey>,missingKeys: null == missingKeys ? _self.missingKeys : missingKeys // ignore: cast_nullable_to_non_nullable
as List<ContractProfileCompletenessKey>,
  ));
}

}


/// Adds pattern-matching-related methods to [ProfileCompleteness].
extension ProfileCompletenessPatterns on ProfileCompleteness {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _ProfileCompleteness value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _ProfileCompleteness() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _ProfileCompleteness value)  $default,){
final _that = this;
switch (_that) {
case _ProfileCompleteness():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _ProfileCompleteness value)?  $default,){
final _that = this;
switch (_that) {
case _ProfileCompleteness() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int percent, @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> completedKeys, @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> missingKeys)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _ProfileCompleteness() when $default != null:
return $default(_that.percent,_that.completedKeys,_that.missingKeys);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int percent, @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> completedKeys, @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> missingKeys)  $default,) {final _that = this;
switch (_that) {
case _ProfileCompleteness():
return $default(_that.percent,_that.completedKeys,_that.missingKeys);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int percent, @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> completedKeys, @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> missingKeys)?  $default,) {final _that = this;
switch (_that) {
case _ProfileCompleteness() when $default != null:
return $default(_that.percent,_that.completedKeys,_that.missingKeys);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _ProfileCompleteness implements ProfileCompleteness {
  const _ProfileCompleteness({required this.percent, @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> completedKeys = const <ContractProfileCompletenessKey>[], @JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown)  List<ContractProfileCompletenessKey> missingKeys = const <ContractProfileCompletenessKey>[]}): _completedKeys = completedKeys,_missingKeys = missingKeys;
  factory _ProfileCompleteness.fromJson(Map<String, dynamic> json) => _$ProfileCompletenessFromJson(json);

@override final  int percent;
 final  List<ContractProfileCompletenessKey> _completedKeys;
@override@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> get completedKeys {
  if (_completedKeys is EqualUnmodifiableListView) return _completedKeys;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_completedKeys);
}

 final  List<ContractProfileCompletenessKey> _missingKeys;
@override@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> get missingKeys {
  if (_missingKeys is EqualUnmodifiableListView) return _missingKeys;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_missingKeys);
}


/// Create a copy of ProfileCompleteness
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$ProfileCompletenessCopyWith<_ProfileCompleteness> get copyWith => __$ProfileCompletenessCopyWithImpl<_ProfileCompleteness>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$ProfileCompletenessToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _ProfileCompleteness&&(identical(other.percent, percent) || other.percent == percent)&&const DeepCollectionEquality().equals(other.completedKeys, _completedKeys)&&const DeepCollectionEquality().equals(other.missingKeys, _missingKeys));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,percent,const DeepCollectionEquality().hash(_completedKeys),const DeepCollectionEquality().hash(_missingKeys));
}

@override
String toString() {
    return 'ProfileCompleteness(percent: $percent, completedKeys: $completedKeys, missingKeys: $missingKeys)';
}


}

/// @nodoc
abstract mixin class _$ProfileCompletenessCopyWith<$Res> implements $ProfileCompletenessCopyWith<$Res> {
  factory _$ProfileCompletenessCopyWith(_ProfileCompleteness value, $Res Function(_ProfileCompleteness) _then) = __$ProfileCompletenessCopyWithImpl;
@override @useResult
$Res call({
 int percent,@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> completedKeys,@JsonKey(unknownEnumValue: ContractProfileCompletenessKey.unknown) List<ContractProfileCompletenessKey> missingKeys
});




}
/// @nodoc
class __$ProfileCompletenessCopyWithImpl<$Res>
    implements _$ProfileCompletenessCopyWith<$Res> {
  __$ProfileCompletenessCopyWithImpl(this._self, this._then);

  final _ProfileCompleteness _self;
  final $Res Function(_ProfileCompleteness) _then;

/// Create a copy of ProfileCompleteness
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? percent = null,Object? completedKeys = null,Object? missingKeys = null,}) {
  return _then(_ProfileCompleteness(
percent: null == percent ? _self.percent : percent // ignore: cast_nullable_to_non_nullable
as int,completedKeys: null == completedKeys ? _self._completedKeys : completedKeys // ignore: cast_nullable_to_non_nullable
as List<ContractProfileCompletenessKey>,missingKeys: null == missingKeys ? _self._missingKeys : missingKeys // ignore: cast_nullable_to_non_nullable
as List<ContractProfileCompletenessKey>,
  ));
}


}


/// @nodoc
mixin _$CareerProfileView {

 String get accountId; int get profileVersion; ProfileBasics get basics; CareerGoal? get careerGoal; List<ProfileSkillItem> get skills; List<ProfileProjectItem> get projects; List<ProfileExperienceItem> get experiences; ProfileCompleteness get completeness; String get updatedAt;
/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CareerProfileViewCopyWith<CareerProfileView> get copyWith => _$CareerProfileViewCopyWithImpl<CareerProfileView>(this as CareerProfileView, _$identity);

  /// Serializes this CareerProfileView to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CareerProfileView;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CareerProfileView&&(identical(other.accountId, _this.accountId) || other.accountId == _this.accountId)&&(identical(other.profileVersion, _this.profileVersion) || other.profileVersion == _this.profileVersion)&&(identical(other.basics, _this.basics) || other.basics == _this.basics)&&(identical(other.careerGoal, _this.careerGoal) || other.careerGoal == _this.careerGoal)&&const DeepCollectionEquality().equals(other.skills, _this.skills)&&const DeepCollectionEquality().equals(other.projects, _this.projects)&&const DeepCollectionEquality().equals(other.experiences, _this.experiences)&&(identical(other.completeness, _this.completeness) || other.completeness == _this.completeness)&&(identical(other.updatedAt, _this.updatedAt) || other.updatedAt == _this.updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CareerProfileView;
  return Object.hash(runtimeType,_this.accountId,_this.profileVersion,_this.basics,_this.careerGoal,const DeepCollectionEquality().hash(_this.skills),const DeepCollectionEquality().hash(_this.projects),const DeepCollectionEquality().hash(_this.experiences),_this.completeness,_this.updatedAt);
}

@override
String toString() {
  final _this = this as CareerProfileView;
  return 'CareerProfileView(accountId: ${_this.accountId}, profileVersion: ${_this.profileVersion}, basics: ${_this.basics}, careerGoal: ${_this.careerGoal}, skills: ${_this.skills}, projects: ${_this.projects}, experiences: ${_this.experiences}, completeness: ${_this.completeness}, updatedAt: ${_this.updatedAt})';
}


}

/// @nodoc
abstract mixin class $CareerProfileViewCopyWith<$Res>  {
  factory $CareerProfileViewCopyWith(CareerProfileView value, $Res Function(CareerProfileView) _then) = _$CareerProfileViewCopyWithImpl;
@useResult
$Res call({
 String accountId, int profileVersion, ProfileBasics basics, CareerGoal? careerGoal, List<ProfileSkillItem> skills, List<ProfileProjectItem> projects, List<ProfileExperienceItem> experiences, ProfileCompleteness completeness, String updatedAt
});


$ProfileBasicsCopyWith<$Res> get basics;$CareerGoalCopyWith<$Res>? get careerGoal;$ProfileCompletenessCopyWith<$Res> get completeness;

}
/// @nodoc
class _$CareerProfileViewCopyWithImpl<$Res>
    implements $CareerProfileViewCopyWith<$Res> {
  _$CareerProfileViewCopyWithImpl(this._self, this._then);

  final CareerProfileView _self;
  final $Res Function(CareerProfileView) _then;

/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? accountId = null,Object? profileVersion = null,Object? basics = null,Object? careerGoal = freezed,Object? skills = null,Object? projects = null,Object? experiences = null,Object? completeness = null,Object? updatedAt = null,}) {
  return _then(CareerProfileView(
accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,profileVersion: null == profileVersion ? _self.profileVersion : profileVersion // ignore: cast_nullable_to_non_nullable
as int,basics: null == basics ? _self.basics : basics // ignore: cast_nullable_to_non_nullable
as ProfileBasics,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as CareerGoal?,skills: null == skills ? _self.skills : skills // ignore: cast_nullable_to_non_nullable
as List<ProfileSkillItem>,projects: null == projects ? _self.projects : projects // ignore: cast_nullable_to_non_nullable
as List<ProfileProjectItem>,experiences: null == experiences ? _self.experiences : experiences // ignore: cast_nullable_to_non_nullable
as List<ProfileExperienceItem>,completeness: null == completeness ? _self.completeness : completeness // ignore: cast_nullable_to_non_nullable
as ProfileCompleteness,updatedAt: null == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as String,
  ));
}
/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ProfileBasicsCopyWith<$Res> get basics {
  
  return $ProfileBasicsCopyWith<$Res>(_self.basics, (value) {
    return _then(_self.copyWith(basics: value));
  });
}/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$CareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $CareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ProfileCompletenessCopyWith<$Res> get completeness {
  
  return $ProfileCompletenessCopyWith<$Res>(_self.completeness, (value) {
    return _then(_self.copyWith(completeness: value));
  });
}
}


/// Adds pattern-matching-related methods to [CareerProfileView].
extension CareerProfileViewPatterns on CareerProfileView {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CareerProfileView value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CareerProfileView() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CareerProfileView value)  $default,){
final _that = this;
switch (_that) {
case _CareerProfileView():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CareerProfileView value)?  $default,){
final _that = this;
switch (_that) {
case _CareerProfileView() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String accountId,  int profileVersion,  ProfileBasics basics,  CareerGoal? careerGoal,  List<ProfileSkillItem> skills,  List<ProfileProjectItem> projects,  List<ProfileExperienceItem> experiences,  ProfileCompleteness completeness,  String updatedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CareerProfileView() when $default != null:
return $default(_that.accountId,_that.profileVersion,_that.basics,_that.careerGoal,_that.skills,_that.projects,_that.experiences,_that.completeness,_that.updatedAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String accountId,  int profileVersion,  ProfileBasics basics,  CareerGoal? careerGoal,  List<ProfileSkillItem> skills,  List<ProfileProjectItem> projects,  List<ProfileExperienceItem> experiences,  ProfileCompleteness completeness,  String updatedAt)  $default,) {final _that = this;
switch (_that) {
case _CareerProfileView():
return $default(_that.accountId,_that.profileVersion,_that.basics,_that.careerGoal,_that.skills,_that.projects,_that.experiences,_that.completeness,_that.updatedAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String accountId,  int profileVersion,  ProfileBasics basics,  CareerGoal? careerGoal,  List<ProfileSkillItem> skills,  List<ProfileProjectItem> projects,  List<ProfileExperienceItem> experiences,  ProfileCompleteness completeness,  String updatedAt)?  $default,) {final _that = this;
switch (_that) {
case _CareerProfileView() when $default != null:
return $default(_that.accountId,_that.profileVersion,_that.basics,_that.careerGoal,_that.skills,_that.projects,_that.experiences,_that.completeness,_that.updatedAt);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _CareerProfileView implements CareerProfileView {
  const _CareerProfileView({required this.accountId, required this.profileVersion, required this.basics, this.careerGoal,  List<ProfileSkillItem> skills = const <ProfileSkillItem>[],  List<ProfileProjectItem> projects = const <ProfileProjectItem>[],  List<ProfileExperienceItem> experiences = const <ProfileExperienceItem>[], required this.completeness, required this.updatedAt}): _skills = skills,_projects = projects,_experiences = experiences;
  factory _CareerProfileView.fromJson(Map<String, dynamic> json) => _$CareerProfileViewFromJson(json);

@override final  String accountId;
@override final  int profileVersion;
@override final  ProfileBasics basics;
@override final  CareerGoal? careerGoal;
 final  List<ProfileSkillItem> _skills;
@override@JsonKey() List<ProfileSkillItem> get skills {
  if (_skills is EqualUnmodifiableListView) return _skills;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_skills);
}

 final  List<ProfileProjectItem> _projects;
@override@JsonKey() List<ProfileProjectItem> get projects {
  if (_projects is EqualUnmodifiableListView) return _projects;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_projects);
}

 final  List<ProfileExperienceItem> _experiences;
@override@JsonKey() List<ProfileExperienceItem> get experiences {
  if (_experiences is EqualUnmodifiableListView) return _experiences;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_experiences);
}

@override final  ProfileCompleteness completeness;
@override final  String updatedAt;

/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CareerProfileViewCopyWith<_CareerProfileView> get copyWith => __$CareerProfileViewCopyWithImpl<_CareerProfileView>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CareerProfileViewToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CareerProfileView&&(identical(other.accountId, accountId) || other.accountId == accountId)&&(identical(other.profileVersion, profileVersion) || other.profileVersion == profileVersion)&&(identical(other.basics, basics) || other.basics == basics)&&(identical(other.careerGoal, careerGoal) || other.careerGoal == careerGoal)&&const DeepCollectionEquality().equals(other.skills, _skills)&&const DeepCollectionEquality().equals(other.projects, _projects)&&const DeepCollectionEquality().equals(other.experiences, _experiences)&&(identical(other.completeness, completeness) || other.completeness == completeness)&&(identical(other.updatedAt, updatedAt) || other.updatedAt == updatedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,accountId,profileVersion,basics,careerGoal,const DeepCollectionEquality().hash(_skills),const DeepCollectionEquality().hash(_projects),const DeepCollectionEquality().hash(_experiences),completeness,updatedAt);
}

@override
String toString() {
    return 'CareerProfileView(accountId: $accountId, profileVersion: $profileVersion, basics: $basics, careerGoal: $careerGoal, skills: $skills, projects: $projects, experiences: $experiences, completeness: $completeness, updatedAt: $updatedAt)';
}


}

/// @nodoc
abstract mixin class _$CareerProfileViewCopyWith<$Res> implements $CareerProfileViewCopyWith<$Res> {
  factory _$CareerProfileViewCopyWith(_CareerProfileView value, $Res Function(_CareerProfileView) _then) = __$CareerProfileViewCopyWithImpl;
@override @useResult
$Res call({
 String accountId, int profileVersion, ProfileBasics basics, CareerGoal? careerGoal, List<ProfileSkillItem> skills, List<ProfileProjectItem> projects, List<ProfileExperienceItem> experiences, ProfileCompleteness completeness, String updatedAt
});


@override $ProfileBasicsCopyWith<$Res> get basics;@override $CareerGoalCopyWith<$Res>? get careerGoal;@override $ProfileCompletenessCopyWith<$Res> get completeness;

}
/// @nodoc
class __$CareerProfileViewCopyWithImpl<$Res>
    implements _$CareerProfileViewCopyWith<$Res> {
  __$CareerProfileViewCopyWithImpl(this._self, this._then);

  final _CareerProfileView _self;
  final $Res Function(_CareerProfileView) _then;

/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? accountId = null,Object? profileVersion = null,Object? basics = null,Object? careerGoal = freezed,Object? skills = null,Object? projects = null,Object? experiences = null,Object? completeness = null,Object? updatedAt = null,}) {
  return _then(_CareerProfileView(
accountId: null == accountId ? _self.accountId : accountId // ignore: cast_nullable_to_non_nullable
as String,profileVersion: null == profileVersion ? _self.profileVersion : profileVersion // ignore: cast_nullable_to_non_nullable
as int,basics: null == basics ? _self.basics : basics // ignore: cast_nullable_to_non_nullable
as ProfileBasics,careerGoal: freezed == careerGoal ? _self.careerGoal : careerGoal // ignore: cast_nullable_to_non_nullable
as CareerGoal?,skills: null == skills ? _self._skills : skills // ignore: cast_nullable_to_non_nullable
as List<ProfileSkillItem>,projects: null == projects ? _self._projects : projects // ignore: cast_nullable_to_non_nullable
as List<ProfileProjectItem>,experiences: null == experiences ? _self._experiences : experiences // ignore: cast_nullable_to_non_nullable
as List<ProfileExperienceItem>,completeness: null == completeness ? _self.completeness : completeness // ignore: cast_nullable_to_non_nullable
as ProfileCompleteness,updatedAt: null == updatedAt ? _self.updatedAt : updatedAt // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ProfileBasicsCopyWith<$Res> get basics {
  
  return $ProfileBasicsCopyWith<$Res>(_self.basics, (value) {
    return _then(_self.copyWith(basics: value));
  });
}/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$CareerGoalCopyWith<$Res>? get careerGoal {
    if (_self.careerGoal == null) {
    return null;
  }

  return $CareerGoalCopyWith<$Res>(_self.careerGoal!, (value) {
    return _then(_self.copyWith(careerGoal: value));
  });
}/// Create a copy of CareerProfileView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$ProfileCompletenessCopyWith<$Res> get completeness {
  
  return $ProfileCompletenessCopyWith<$Res>(_self.completeness, (value) {
    return _then(_self.copyWith(completeness: value));
  });
}
}


/// @nodoc
mixin _$PatchProfileBasicsInput {

@JsonKey(includeIfNull: false) String? get fullName;@JsonKey(includeIfNull: false) String? get contactEmail;@JsonKey(includeIfNull: false) String? get phone;@JsonKey(includeIfNull: false) String? get headline;@JsonKey(includeIfNull: false) String? get location;@JsonKey(includeIfNull: false) String? get summary;@JsonKey(includeIfNull: false) List<ProfileEducationItem>? get education;@JsonKey(includeIfNull: false) List<ProfileLinkItem>? get links;
/// Create a copy of PatchProfileBasicsInput
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PatchProfileBasicsInputCopyWith<PatchProfileBasicsInput> get copyWith => _$PatchProfileBasicsInputCopyWithImpl<PatchProfileBasicsInput>(this as PatchProfileBasicsInput, _$identity);

  /// Serializes this PatchProfileBasicsInput to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PatchProfileBasicsInput;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PatchProfileBasicsInput&&(identical(other.fullName, _this.fullName) || other.fullName == _this.fullName)&&(identical(other.contactEmail, _this.contactEmail) || other.contactEmail == _this.contactEmail)&&(identical(other.phone, _this.phone) || other.phone == _this.phone)&&(identical(other.headline, _this.headline) || other.headline == _this.headline)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.summary, _this.summary) || other.summary == _this.summary)&&const DeepCollectionEquality().equals(other.education, _this.education)&&const DeepCollectionEquality().equals(other.links, _this.links));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PatchProfileBasicsInput;
  return Object.hash(runtimeType,_this.fullName,_this.contactEmail,_this.phone,_this.headline,_this.location,_this.summary,const DeepCollectionEquality().hash(_this.education),const DeepCollectionEquality().hash(_this.links));
}

@override
String toString() {
  final _this = this as PatchProfileBasicsInput;
  return 'PatchProfileBasicsInput(fullName: ${_this.fullName}, contactEmail: ${_this.contactEmail}, phone: ${_this.phone}, headline: ${_this.headline}, location: ${_this.location}, summary: ${_this.summary}, education: ${_this.education}, links: ${_this.links})';
}


}

/// @nodoc
abstract mixin class $PatchProfileBasicsInputCopyWith<$Res>  {
  factory $PatchProfileBasicsInputCopyWith(PatchProfileBasicsInput value, $Res Function(PatchProfileBasicsInput) _then) = _$PatchProfileBasicsInputCopyWithImpl;
@useResult
$Res call({
@JsonKey(includeIfNull: false) String? fullName,@JsonKey(includeIfNull: false) String? contactEmail,@JsonKey(includeIfNull: false) String? phone,@JsonKey(includeIfNull: false) String? headline,@JsonKey(includeIfNull: false) String? location,@JsonKey(includeIfNull: false) String? summary,@JsonKey(includeIfNull: false) List<ProfileEducationItem>? education,@JsonKey(includeIfNull: false) List<ProfileLinkItem>? links
});




}
/// @nodoc
class _$PatchProfileBasicsInputCopyWithImpl<$Res>
    implements $PatchProfileBasicsInputCopyWith<$Res> {
  _$PatchProfileBasicsInputCopyWithImpl(this._self, this._then);

  final PatchProfileBasicsInput _self;
  final $Res Function(PatchProfileBasicsInput) _then;

/// Create a copy of PatchProfileBasicsInput
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? fullName = freezed,Object? contactEmail = freezed,Object? phone = freezed,Object? headline = freezed,Object? location = freezed,Object? summary = freezed,Object? education = freezed,Object? links = freezed,}) {
  return _then(PatchProfileBasicsInput(
fullName: freezed == fullName ? _self.fullName : fullName // ignore: cast_nullable_to_non_nullable
as String?,contactEmail: freezed == contactEmail ? _self.contactEmail : contactEmail // ignore: cast_nullable_to_non_nullable
as String?,phone: freezed == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String?,headline: freezed == headline ? _self.headline : headline // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,education: freezed == education ? _self.education : education // ignore: cast_nullable_to_non_nullable
as List<ProfileEducationItem>?,links: freezed == links ? _self.links : links // ignore: cast_nullable_to_non_nullable
as List<ProfileLinkItem>?,
  ));
}

}


/// Adds pattern-matching-related methods to [PatchProfileBasicsInput].
extension PatchProfileBasicsInputPatterns on PatchProfileBasicsInput {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PatchProfileBasicsInput value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PatchProfileBasicsInput() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PatchProfileBasicsInput value)  $default,){
final _that = this;
switch (_that) {
case _PatchProfileBasicsInput():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PatchProfileBasicsInput value)?  $default,){
final _that = this;
switch (_that) {
case _PatchProfileBasicsInput() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  String? fullName, @JsonKey(includeIfNull: false)  String? contactEmail, @JsonKey(includeIfNull: false)  String? phone, @JsonKey(includeIfNull: false)  String? headline, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? summary, @JsonKey(includeIfNull: false)  List<ProfileEducationItem>? education, @JsonKey(includeIfNull: false)  List<ProfileLinkItem>? links)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PatchProfileBasicsInput() when $default != null:
return $default(_that.fullName,_that.contactEmail,_that.phone,_that.headline,_that.location,_that.summary,_that.education,_that.links);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  String? fullName, @JsonKey(includeIfNull: false)  String? contactEmail, @JsonKey(includeIfNull: false)  String? phone, @JsonKey(includeIfNull: false)  String? headline, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? summary, @JsonKey(includeIfNull: false)  List<ProfileEducationItem>? education, @JsonKey(includeIfNull: false)  List<ProfileLinkItem>? links)  $default,) {final _that = this;
switch (_that) {
case _PatchProfileBasicsInput():
return $default(_that.fullName,_that.contactEmail,_that.phone,_that.headline,_that.location,_that.summary,_that.education,_that.links);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(includeIfNull: false)  String? fullName, @JsonKey(includeIfNull: false)  String? contactEmail, @JsonKey(includeIfNull: false)  String? phone, @JsonKey(includeIfNull: false)  String? headline, @JsonKey(includeIfNull: false)  String? location, @JsonKey(includeIfNull: false)  String? summary, @JsonKey(includeIfNull: false)  List<ProfileEducationItem>? education, @JsonKey(includeIfNull: false)  List<ProfileLinkItem>? links)?  $default,) {final _that = this;
switch (_that) {
case _PatchProfileBasicsInput() when $default != null:
return $default(_that.fullName,_that.contactEmail,_that.phone,_that.headline,_that.location,_that.summary,_that.education,_that.links);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _PatchProfileBasicsInput implements PatchProfileBasicsInput {
  const _PatchProfileBasicsInput({@JsonKey(includeIfNull: false) this.fullName, @JsonKey(includeIfNull: false) this.contactEmail, @JsonKey(includeIfNull: false) this.phone, @JsonKey(includeIfNull: false) this.headline, @JsonKey(includeIfNull: false) this.location, @JsonKey(includeIfNull: false) this.summary, @JsonKey(includeIfNull: false)  List<ProfileEducationItem>? education, @JsonKey(includeIfNull: false)  List<ProfileLinkItem>? links}): _education = education,_links = links;
  factory _PatchProfileBasicsInput.fromJson(Map<String, dynamic> json) => _$PatchProfileBasicsInputFromJson(json);

@override@JsonKey(includeIfNull: false) final  String? fullName;
@override@JsonKey(includeIfNull: false) final  String? contactEmail;
@override@JsonKey(includeIfNull: false) final  String? phone;
@override@JsonKey(includeIfNull: false) final  String? headline;
@override@JsonKey(includeIfNull: false) final  String? location;
@override@JsonKey(includeIfNull: false) final  String? summary;
 final  List<ProfileEducationItem>? _education;
@override@JsonKey(includeIfNull: false) List<ProfileEducationItem>? get education {
  final value = _education;
  if (value == null) return null;
  if (_education is EqualUnmodifiableListView) return _education;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}

 final  List<ProfileLinkItem>? _links;
@override@JsonKey(includeIfNull: false) List<ProfileLinkItem>? get links {
  final value = _links;
  if (value == null) return null;
  if (_links is EqualUnmodifiableListView) return _links;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}


/// Create a copy of PatchProfileBasicsInput
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PatchProfileBasicsInputCopyWith<_PatchProfileBasicsInput> get copyWith => __$PatchProfileBasicsInputCopyWithImpl<_PatchProfileBasicsInput>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PatchProfileBasicsInputToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PatchProfileBasicsInput&&(identical(other.fullName, fullName) || other.fullName == fullName)&&(identical(other.contactEmail, contactEmail) || other.contactEmail == contactEmail)&&(identical(other.phone, phone) || other.phone == phone)&&(identical(other.headline, headline) || other.headline == headline)&&(identical(other.location, location) || other.location == location)&&(identical(other.summary, summary) || other.summary == summary)&&const DeepCollectionEquality().equals(other.education, _education)&&const DeepCollectionEquality().equals(other.links, _links));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,fullName,contactEmail,phone,headline,location,summary,const DeepCollectionEquality().hash(_education),const DeepCollectionEquality().hash(_links));
}

@override
String toString() {
    return 'PatchProfileBasicsInput(fullName: $fullName, contactEmail: $contactEmail, phone: $phone, headline: $headline, location: $location, summary: $summary, education: $education, links: $links)';
}


}

/// @nodoc
abstract mixin class _$PatchProfileBasicsInputCopyWith<$Res> implements $PatchProfileBasicsInputCopyWith<$Res> {
  factory _$PatchProfileBasicsInputCopyWith(_PatchProfileBasicsInput value, $Res Function(_PatchProfileBasicsInput) _then) = __$PatchProfileBasicsInputCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(includeIfNull: false) String? fullName,@JsonKey(includeIfNull: false) String? contactEmail,@JsonKey(includeIfNull: false) String? phone,@JsonKey(includeIfNull: false) String? headline,@JsonKey(includeIfNull: false) String? location,@JsonKey(includeIfNull: false) String? summary,@JsonKey(includeIfNull: false) List<ProfileEducationItem>? education,@JsonKey(includeIfNull: false) List<ProfileLinkItem>? links
});




}
/// @nodoc
class __$PatchProfileBasicsInputCopyWithImpl<$Res>
    implements _$PatchProfileBasicsInputCopyWith<$Res> {
  __$PatchProfileBasicsInputCopyWithImpl(this._self, this._then);

  final _PatchProfileBasicsInput _self;
  final $Res Function(_PatchProfileBasicsInput) _then;

/// Create a copy of PatchProfileBasicsInput
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? fullName = freezed,Object? contactEmail = freezed,Object? phone = freezed,Object? headline = freezed,Object? location = freezed,Object? summary = freezed,Object? education = freezed,Object? links = freezed,}) {
  return _then(_PatchProfileBasicsInput(
fullName: freezed == fullName ? _self.fullName : fullName // ignore: cast_nullable_to_non_nullable
as String?,contactEmail: freezed == contactEmail ? _self.contactEmail : contactEmail // ignore: cast_nullable_to_non_nullable
as String?,phone: freezed == phone ? _self.phone : phone // ignore: cast_nullable_to_non_nullable
as String?,headline: freezed == headline ? _self.headline : headline // ignore: cast_nullable_to_non_nullable
as String?,location: freezed == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String?,summary: freezed == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as String?,education: freezed == education ? _self._education : education // ignore: cast_nullable_to_non_nullable
as List<ProfileEducationItem>?,links: freezed == links ? _self._links : links // ignore: cast_nullable_to_non_nullable
as List<ProfileLinkItem>?,
  ));
}


}


/// @nodoc
mixin _$PatchProfileInput {

@JsonKey(includeIfNull: false) int? get expectedVersion; PatchProfileBasicsInput get basics;
/// Create a copy of PatchProfileInput
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PatchProfileInputCopyWith<PatchProfileInput> get copyWith => _$PatchProfileInputCopyWithImpl<PatchProfileInput>(this as PatchProfileInput, _$identity);

  /// Serializes this PatchProfileInput to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PatchProfileInput;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PatchProfileInput&&(identical(other.expectedVersion, _this.expectedVersion) || other.expectedVersion == _this.expectedVersion)&&(identical(other.basics, _this.basics) || other.basics == _this.basics));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PatchProfileInput;
  return Object.hash(runtimeType,_this.expectedVersion,_this.basics);
}

@override
String toString() {
  final _this = this as PatchProfileInput;
  return 'PatchProfileInput(expectedVersion: ${_this.expectedVersion}, basics: ${_this.basics})';
}


}

/// @nodoc
abstract mixin class $PatchProfileInputCopyWith<$Res>  {
  factory $PatchProfileInputCopyWith(PatchProfileInput value, $Res Function(PatchProfileInput) _then) = _$PatchProfileInputCopyWithImpl;
@useResult
$Res call({
@JsonKey(includeIfNull: false) int? expectedVersion, PatchProfileBasicsInput basics
});


$PatchProfileBasicsInputCopyWith<$Res> get basics;

}
/// @nodoc
class _$PatchProfileInputCopyWithImpl<$Res>
    implements $PatchProfileInputCopyWith<$Res> {
  _$PatchProfileInputCopyWithImpl(this._self, this._then);

  final PatchProfileInput _self;
  final $Res Function(PatchProfileInput) _then;

/// Create a copy of PatchProfileInput
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? expectedVersion = freezed,Object? basics = null,}) {
  return _then(PatchProfileInput(
expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,basics: null == basics ? _self.basics : basics // ignore: cast_nullable_to_non_nullable
as PatchProfileBasicsInput,
  ));
}
/// Create a copy of PatchProfileInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PatchProfileBasicsInputCopyWith<$Res> get basics {
  
  return $PatchProfileBasicsInputCopyWith<$Res>(_self.basics, (value) {
    return _then(_self.copyWith(basics: value));
  });
}
}


/// Adds pattern-matching-related methods to [PatchProfileInput].
extension PatchProfileInputPatterns on PatchProfileInput {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PatchProfileInput value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PatchProfileInput() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PatchProfileInput value)  $default,){
final _that = this;
switch (_that) {
case _PatchProfileInput():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PatchProfileInput value)?  $default,){
final _that = this;
switch (_that) {
case _PatchProfileInput() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  int? expectedVersion,  PatchProfileBasicsInput basics)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PatchProfileInput() when $default != null:
return $default(_that.expectedVersion,_that.basics);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  int? expectedVersion,  PatchProfileBasicsInput basics)  $default,) {final _that = this;
switch (_that) {
case _PatchProfileInput():
return $default(_that.expectedVersion,_that.basics);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(includeIfNull: false)  int? expectedVersion,  PatchProfileBasicsInput basics)?  $default,) {final _that = this;
switch (_that) {
case _PatchProfileInput() when $default != null:
return $default(_that.expectedVersion,_that.basics);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _PatchProfileInput implements PatchProfileInput {
  const _PatchProfileInput({@JsonKey(includeIfNull: false) this.expectedVersion, required this.basics});
  factory _PatchProfileInput.fromJson(Map<String, dynamic> json) => _$PatchProfileInputFromJson(json);

@override@JsonKey(includeIfNull: false) final  int? expectedVersion;
@override final  PatchProfileBasicsInput basics;

/// Create a copy of PatchProfileInput
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PatchProfileInputCopyWith<_PatchProfileInput> get copyWith => __$PatchProfileInputCopyWithImpl<_PatchProfileInput>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PatchProfileInputToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PatchProfileInput&&(identical(other.expectedVersion, expectedVersion) || other.expectedVersion == expectedVersion)&&(identical(other.basics, basics) || other.basics == basics));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,expectedVersion,basics);
}

@override
String toString() {
    return 'PatchProfileInput(expectedVersion: $expectedVersion, basics: $basics)';
}


}

/// @nodoc
abstract mixin class _$PatchProfileInputCopyWith<$Res> implements $PatchProfileInputCopyWith<$Res> {
  factory _$PatchProfileInputCopyWith(_PatchProfileInput value, $Res Function(_PatchProfileInput) _then) = __$PatchProfileInputCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(includeIfNull: false) int? expectedVersion, PatchProfileBasicsInput basics
});


@override $PatchProfileBasicsInputCopyWith<$Res> get basics;

}
/// @nodoc
class __$PatchProfileInputCopyWithImpl<$Res>
    implements _$PatchProfileInputCopyWith<$Res> {
  __$PatchProfileInputCopyWithImpl(this._self, this._then);

  final _PatchProfileInput _self;
  final $Res Function(_PatchProfileInput) _then;

/// Create a copy of PatchProfileInput
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? expectedVersion = freezed,Object? basics = null,}) {
  return _then(_PatchProfileInput(
expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,basics: null == basics ? _self.basics : basics // ignore: cast_nullable_to_non_nullable
as PatchProfileBasicsInput,
  ));
}

/// Create a copy of PatchProfileInput
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$PatchProfileBasicsInputCopyWith<$Res> get basics {
  
  return $PatchProfileBasicsInputCopyWith<$Res>(_self.basics, (value) {
    return _then(_self.copyWith(basics: value));
  });
}
}


/// @nodoc
mixin _$PatchCareerGoalInput {

@JsonKey(includeIfNull: false) int? get expectedVersion;@JsonKey(includeIfNull: false) String? get targetRole;@JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown) CareerLevel? get level;@JsonKey(includeIfNull: false) List<String>? get preferredLocations;@JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode>? get workModes;
/// Create a copy of PatchCareerGoalInput
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$PatchCareerGoalInputCopyWith<PatchCareerGoalInput> get copyWith => _$PatchCareerGoalInputCopyWithImpl<PatchCareerGoalInput>(this as PatchCareerGoalInput, _$identity);

  /// Serializes this PatchCareerGoalInput to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as PatchCareerGoalInput;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is PatchCareerGoalInput&&(identical(other.expectedVersion, _this.expectedVersion) || other.expectedVersion == _this.expectedVersion)&&(identical(other.targetRole, _this.targetRole) || other.targetRole == _this.targetRole)&&(identical(other.level, _this.level) || other.level == _this.level)&&const DeepCollectionEquality().equals(other.preferredLocations, _this.preferredLocations)&&const DeepCollectionEquality().equals(other.workModes, _this.workModes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as PatchCareerGoalInput;
  return Object.hash(runtimeType,_this.expectedVersion,_this.targetRole,_this.level,const DeepCollectionEquality().hash(_this.preferredLocations),const DeepCollectionEquality().hash(_this.workModes));
}

@override
String toString() {
  final _this = this as PatchCareerGoalInput;
  return 'PatchCareerGoalInput(expectedVersion: ${_this.expectedVersion}, targetRole: ${_this.targetRole}, level: ${_this.level}, preferredLocations: ${_this.preferredLocations}, workModes: ${_this.workModes})';
}


}

/// @nodoc
abstract mixin class $PatchCareerGoalInputCopyWith<$Res>  {
  factory $PatchCareerGoalInputCopyWith(PatchCareerGoalInput value, $Res Function(PatchCareerGoalInput) _then) = _$PatchCareerGoalInputCopyWithImpl;
@useResult
$Res call({
@JsonKey(includeIfNull: false) int? expectedVersion,@JsonKey(includeIfNull: false) String? targetRole,@JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown) CareerLevel? level,@JsonKey(includeIfNull: false) List<String>? preferredLocations,@JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode>? workModes
});




}
/// @nodoc
class _$PatchCareerGoalInputCopyWithImpl<$Res>
    implements $PatchCareerGoalInputCopyWith<$Res> {
  _$PatchCareerGoalInputCopyWithImpl(this._self, this._then);

  final PatchCareerGoalInput _self;
  final $Res Function(PatchCareerGoalInput) _then;

/// Create a copy of PatchCareerGoalInput
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? expectedVersion = freezed,Object? targetRole = freezed,Object? level = freezed,Object? preferredLocations = freezed,Object? workModes = freezed,}) {
  return _then(PatchCareerGoalInput(
expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredLocations: freezed == preferredLocations ? _self.preferredLocations : preferredLocations // ignore: cast_nullable_to_non_nullable
as List<String>?,workModes: freezed == workModes ? _self.workModes : workModes // ignore: cast_nullable_to_non_nullable
as List<ContractWorkMode>?,
  ));
}

}


/// Adds pattern-matching-related methods to [PatchCareerGoalInput].
extension PatchCareerGoalInputPatterns on PatchCareerGoalInput {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _PatchCareerGoalInput value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _PatchCareerGoalInput() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _PatchCareerGoalInput value)  $default,){
final _that = this;
switch (_that) {
case _PatchCareerGoalInput():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _PatchCareerGoalInput value)?  $default,){
final _that = this;
switch (_that) {
case _PatchCareerGoalInput() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  int? expectedVersion, @JsonKey(includeIfNull: false)  String? targetRole, @JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown)  CareerLevel? level, @JsonKey(includeIfNull: false)  List<String>? preferredLocations, @JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode>? workModes)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _PatchCareerGoalInput() when $default != null:
return $default(_that.expectedVersion,_that.targetRole,_that.level,_that.preferredLocations,_that.workModes);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(includeIfNull: false)  int? expectedVersion, @JsonKey(includeIfNull: false)  String? targetRole, @JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown)  CareerLevel? level, @JsonKey(includeIfNull: false)  List<String>? preferredLocations, @JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode>? workModes)  $default,) {final _that = this;
switch (_that) {
case _PatchCareerGoalInput():
return $default(_that.expectedVersion,_that.targetRole,_that.level,_that.preferredLocations,_that.workModes);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(includeIfNull: false)  int? expectedVersion, @JsonKey(includeIfNull: false)  String? targetRole, @JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown)  CareerLevel? level, @JsonKey(includeIfNull: false)  List<String>? preferredLocations, @JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode>? workModes)?  $default,) {final _that = this;
switch (_that) {
case _PatchCareerGoalInput() when $default != null:
return $default(_that.expectedVersion,_that.targetRole,_that.level,_that.preferredLocations,_that.workModes);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _PatchCareerGoalInput implements PatchCareerGoalInput {
  const _PatchCareerGoalInput({@JsonKey(includeIfNull: false) this.expectedVersion, @JsonKey(includeIfNull: false) this.targetRole, @JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown) this.level, @JsonKey(includeIfNull: false)  List<String>? preferredLocations, @JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown)  List<ContractWorkMode>? workModes}): _preferredLocations = preferredLocations,_workModes = workModes;
  factory _PatchCareerGoalInput.fromJson(Map<String, dynamic> json) => _$PatchCareerGoalInputFromJson(json);

@override@JsonKey(includeIfNull: false) final  int? expectedVersion;
@override@JsonKey(includeIfNull: false) final  String? targetRole;
@override@JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown) final  CareerLevel? level;
 final  List<String>? _preferredLocations;
@override@JsonKey(includeIfNull: false) List<String>? get preferredLocations {
  final value = _preferredLocations;
  if (value == null) return null;
  if (_preferredLocations is EqualUnmodifiableListView) return _preferredLocations;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}

 final  List<ContractWorkMode>? _workModes;
@override@JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode>? get workModes {
  final value = _workModes;
  if (value == null) return null;
  if (_workModes is EqualUnmodifiableListView) return _workModes;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(value);
}


/// Create a copy of PatchCareerGoalInput
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$PatchCareerGoalInputCopyWith<_PatchCareerGoalInput> get copyWith => __$PatchCareerGoalInputCopyWithImpl<_PatchCareerGoalInput>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$PatchCareerGoalInputToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _PatchCareerGoalInput&&(identical(other.expectedVersion, expectedVersion) || other.expectedVersion == expectedVersion)&&(identical(other.targetRole, targetRole) || other.targetRole == targetRole)&&(identical(other.level, level) || other.level == level)&&const DeepCollectionEquality().equals(other.preferredLocations, _preferredLocations)&&const DeepCollectionEquality().equals(other.workModes, _workModes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,expectedVersion,targetRole,level,const DeepCollectionEquality().hash(_preferredLocations),const DeepCollectionEquality().hash(_workModes));
}

@override
String toString() {
    return 'PatchCareerGoalInput(expectedVersion: $expectedVersion, targetRole: $targetRole, level: $level, preferredLocations: $preferredLocations, workModes: $workModes)';
}


}

/// @nodoc
abstract mixin class _$PatchCareerGoalInputCopyWith<$Res> implements $PatchCareerGoalInputCopyWith<$Res> {
  factory _$PatchCareerGoalInputCopyWith(_PatchCareerGoalInput value, $Res Function(_PatchCareerGoalInput) _then) = __$PatchCareerGoalInputCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(includeIfNull: false) int? expectedVersion,@JsonKey(includeIfNull: false) String? targetRole,@JsonKey(includeIfNull: false, unknownEnumValue: CareerLevel.unknown) CareerLevel? level,@JsonKey(includeIfNull: false) List<String>? preferredLocations,@JsonKey(includeIfNull: false, unknownEnumValue: ContractWorkMode.unknown) List<ContractWorkMode>? workModes
});




}
/// @nodoc
class __$PatchCareerGoalInputCopyWithImpl<$Res>
    implements _$PatchCareerGoalInputCopyWith<$Res> {
  __$PatchCareerGoalInputCopyWithImpl(this._self, this._then);

  final _PatchCareerGoalInput _self;
  final $Res Function(_PatchCareerGoalInput) _then;

/// Create a copy of PatchCareerGoalInput
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? expectedVersion = freezed,Object? targetRole = freezed,Object? level = freezed,Object? preferredLocations = freezed,Object? workModes = freezed,}) {
  return _then(_PatchCareerGoalInput(
expectedVersion: freezed == expectedVersion ? _self.expectedVersion : expectedVersion // ignore: cast_nullable_to_non_nullable
as int?,targetRole: freezed == targetRole ? _self.targetRole : targetRole // ignore: cast_nullable_to_non_nullable
as String?,level: freezed == level ? _self.level : level // ignore: cast_nullable_to_non_nullable
as CareerLevel?,preferredLocations: freezed == preferredLocations ? _self._preferredLocations : preferredLocations // ignore: cast_nullable_to_non_nullable
as List<String>?,workModes: freezed == workModes ? _self._workModes : workModes // ignore: cast_nullable_to_non_nullable
as List<ContractWorkMode>?,
  ));
}


}


/// @nodoc
mixin _$JobMatchBadgeSummary {

@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown) ContractJobMatchTier get matchTier; String get summaryVi; bool get isStale;
/// Create a copy of JobMatchBadgeSummary
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$JobMatchBadgeSummaryCopyWith<JobMatchBadgeSummary> get copyWith => _$JobMatchBadgeSummaryCopyWithImpl<JobMatchBadgeSummary>(this as JobMatchBadgeSummary, _$identity);

  /// Serializes this JobMatchBadgeSummary to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as JobMatchBadgeSummary;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is JobMatchBadgeSummary&&(identical(other.matchTier, _this.matchTier) || other.matchTier == _this.matchTier)&&(identical(other.summaryVi, _this.summaryVi) || other.summaryVi == _this.summaryVi)&&(identical(other.isStale, _this.isStale) || other.isStale == _this.isStale));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as JobMatchBadgeSummary;
  return Object.hash(runtimeType,_this.matchTier,_this.summaryVi,_this.isStale);
}

@override
String toString() {
  final _this = this as JobMatchBadgeSummary;
  return 'JobMatchBadgeSummary(matchTier: ${_this.matchTier}, summaryVi: ${_this.summaryVi}, isStale: ${_this.isStale})';
}


}

/// @nodoc
abstract mixin class $JobMatchBadgeSummaryCopyWith<$Res>  {
  factory $JobMatchBadgeSummaryCopyWith(JobMatchBadgeSummary value, $Res Function(JobMatchBadgeSummary) _then) = _$JobMatchBadgeSummaryCopyWithImpl;
@useResult
$Res call({
@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown) ContractJobMatchTier matchTier, String summaryVi, bool isStale
});




}
/// @nodoc
class _$JobMatchBadgeSummaryCopyWithImpl<$Res>
    implements $JobMatchBadgeSummaryCopyWith<$Res> {
  _$JobMatchBadgeSummaryCopyWithImpl(this._self, this._then);

  final JobMatchBadgeSummary _self;
  final $Res Function(JobMatchBadgeSummary) _then;

/// Create a copy of JobMatchBadgeSummary
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? matchTier = null,Object? summaryVi = null,Object? isStale = null,}) {
  return _then(JobMatchBadgeSummary(
matchTier: null == matchTier ? _self.matchTier : matchTier // ignore: cast_nullable_to_non_nullable
as ContractJobMatchTier,summaryVi: null == summaryVi ? _self.summaryVi : summaryVi // ignore: cast_nullable_to_non_nullable
as String,isStale: null == isStale ? _self.isStale : isStale // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [JobMatchBadgeSummary].
extension JobMatchBadgeSummaryPatterns on JobMatchBadgeSummary {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _JobMatchBadgeSummary value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _JobMatchBadgeSummary() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _JobMatchBadgeSummary value)  $default,){
final _that = this;
switch (_that) {
case _JobMatchBadgeSummary():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _JobMatchBadgeSummary value)?  $default,){
final _that = this;
switch (_that) {
case _JobMatchBadgeSummary() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown)  ContractJobMatchTier matchTier,  String summaryVi,  bool isStale)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _JobMatchBadgeSummary() when $default != null:
return $default(_that.matchTier,_that.summaryVi,_that.isStale);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function(@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown)  ContractJobMatchTier matchTier,  String summaryVi,  bool isStale)  $default,) {final _that = this;
switch (_that) {
case _JobMatchBadgeSummary():
return $default(_that.matchTier,_that.summaryVi,_that.isStale);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function(@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown)  ContractJobMatchTier matchTier,  String summaryVi,  bool isStale)?  $default,) {final _that = this;
switch (_that) {
case _JobMatchBadgeSummary() when $default != null:
return $default(_that.matchTier,_that.summaryVi,_that.isStale);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _JobMatchBadgeSummary implements JobMatchBadgeSummary {
  const _JobMatchBadgeSummary({@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown) required this.matchTier, required this.summaryVi, required this.isStale});
  factory _JobMatchBadgeSummary.fromJson(Map<String, dynamic> json) => _$JobMatchBadgeSummaryFromJson(json);

@override@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown) final  ContractJobMatchTier matchTier;
@override final  String summaryVi;
@override final  bool isStale;

/// Create a copy of JobMatchBadgeSummary
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$JobMatchBadgeSummaryCopyWith<_JobMatchBadgeSummary> get copyWith => __$JobMatchBadgeSummaryCopyWithImpl<_JobMatchBadgeSummary>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$JobMatchBadgeSummaryToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _JobMatchBadgeSummary&&(identical(other.matchTier, matchTier) || other.matchTier == matchTier)&&(identical(other.summaryVi, summaryVi) || other.summaryVi == summaryVi)&&(identical(other.isStale, isStale) || other.isStale == isStale));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,matchTier,summaryVi,isStale);
}

@override
String toString() {
    return 'JobMatchBadgeSummary(matchTier: $matchTier, summaryVi: $summaryVi, isStale: $isStale)';
}


}

/// @nodoc
abstract mixin class _$JobMatchBadgeSummaryCopyWith<$Res> implements $JobMatchBadgeSummaryCopyWith<$Res> {
  factory _$JobMatchBadgeSummaryCopyWith(_JobMatchBadgeSummary value, $Res Function(_JobMatchBadgeSummary) _then) = __$JobMatchBadgeSummaryCopyWithImpl;
@override @useResult
$Res call({
@JsonKey(unknownEnumValue: ContractJobMatchTier.unknown) ContractJobMatchTier matchTier, String summaryVi, bool isStale
});




}
/// @nodoc
class __$JobMatchBadgeSummaryCopyWithImpl<$Res>
    implements _$JobMatchBadgeSummaryCopyWith<$Res> {
  __$JobMatchBadgeSummaryCopyWithImpl(this._self, this._then);

  final _JobMatchBadgeSummary _self;
  final $Res Function(_JobMatchBadgeSummary) _then;

/// Create a copy of JobMatchBadgeSummary
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? matchTier = null,Object? summaryVi = null,Object? isStale = null,}) {
  return _then(_JobMatchBadgeSummary(
matchTier: null == matchTier ? _self.matchTier : matchTier // ignore: cast_nullable_to_non_nullable
as ContractJobMatchTier,summaryVi: null == summaryVi ? _self.summaryVi : summaryVi // ignore: cast_nullable_to_non_nullable
as String,isStale: null == isStale ? _self.isStale : isStale // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}


/// @nodoc
mixin _$JobProvenance {

 String get sourceKey; String get sourceDisplayName; String get canonicalUrl; String get firstSeenAt; String get lastSeenAt;
/// Create a copy of JobProvenance
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$JobProvenanceCopyWith<JobProvenance> get copyWith => _$JobProvenanceCopyWithImpl<JobProvenance>(this as JobProvenance, _$identity);

  /// Serializes this JobProvenance to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as JobProvenance;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is JobProvenance&&(identical(other.sourceKey, _this.sourceKey) || other.sourceKey == _this.sourceKey)&&(identical(other.sourceDisplayName, _this.sourceDisplayName) || other.sourceDisplayName == _this.sourceDisplayName)&&(identical(other.canonicalUrl, _this.canonicalUrl) || other.canonicalUrl == _this.canonicalUrl)&&(identical(other.firstSeenAt, _this.firstSeenAt) || other.firstSeenAt == _this.firstSeenAt)&&(identical(other.lastSeenAt, _this.lastSeenAt) || other.lastSeenAt == _this.lastSeenAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as JobProvenance;
  return Object.hash(runtimeType,_this.sourceKey,_this.sourceDisplayName,_this.canonicalUrl,_this.firstSeenAt,_this.lastSeenAt);
}

@override
String toString() {
  final _this = this as JobProvenance;
  return 'JobProvenance(sourceKey: ${_this.sourceKey}, sourceDisplayName: ${_this.sourceDisplayName}, canonicalUrl: ${_this.canonicalUrl}, firstSeenAt: ${_this.firstSeenAt}, lastSeenAt: ${_this.lastSeenAt})';
}


}

/// @nodoc
abstract mixin class $JobProvenanceCopyWith<$Res>  {
  factory $JobProvenanceCopyWith(JobProvenance value, $Res Function(JobProvenance) _then) = _$JobProvenanceCopyWithImpl;
@useResult
$Res call({
 String sourceKey, String sourceDisplayName, String canonicalUrl, String firstSeenAt, String lastSeenAt
});




}
/// @nodoc
class _$JobProvenanceCopyWithImpl<$Res>
    implements $JobProvenanceCopyWith<$Res> {
  _$JobProvenanceCopyWithImpl(this._self, this._then);

  final JobProvenance _self;
  final $Res Function(JobProvenance) _then;

/// Create a copy of JobProvenance
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? sourceKey = null,Object? sourceDisplayName = null,Object? canonicalUrl = null,Object? firstSeenAt = null,Object? lastSeenAt = null,}) {
  return _then(JobProvenance(
sourceKey: null == sourceKey ? _self.sourceKey : sourceKey // ignore: cast_nullable_to_non_nullable
as String,sourceDisplayName: null == sourceDisplayName ? _self.sourceDisplayName : sourceDisplayName // ignore: cast_nullable_to_non_nullable
as String,canonicalUrl: null == canonicalUrl ? _self.canonicalUrl : canonicalUrl // ignore: cast_nullable_to_non_nullable
as String,firstSeenAt: null == firstSeenAt ? _self.firstSeenAt : firstSeenAt // ignore: cast_nullable_to_non_nullable
as String,lastSeenAt: null == lastSeenAt ? _self.lastSeenAt : lastSeenAt // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [JobProvenance].
extension JobProvenancePatterns on JobProvenance {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _JobProvenance value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _JobProvenance() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _JobProvenance value)  $default,){
final _that = this;
switch (_that) {
case _JobProvenance():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _JobProvenance value)?  $default,){
final _that = this;
switch (_that) {
case _JobProvenance() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String sourceKey,  String sourceDisplayName,  String canonicalUrl,  String firstSeenAt,  String lastSeenAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _JobProvenance() when $default != null:
return $default(_that.sourceKey,_that.sourceDisplayName,_that.canonicalUrl,_that.firstSeenAt,_that.lastSeenAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String sourceKey,  String sourceDisplayName,  String canonicalUrl,  String firstSeenAt,  String lastSeenAt)  $default,) {final _that = this;
switch (_that) {
case _JobProvenance():
return $default(_that.sourceKey,_that.sourceDisplayName,_that.canonicalUrl,_that.firstSeenAt,_that.lastSeenAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String sourceKey,  String sourceDisplayName,  String canonicalUrl,  String firstSeenAt,  String lastSeenAt)?  $default,) {final _that = this;
switch (_that) {
case _JobProvenance() when $default != null:
return $default(_that.sourceKey,_that.sourceDisplayName,_that.canonicalUrl,_that.firstSeenAt,_that.lastSeenAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _JobProvenance implements JobProvenance {
  const _JobProvenance({required this.sourceKey, required this.sourceDisplayName, required this.canonicalUrl, required this.firstSeenAt, required this.lastSeenAt});
  factory _JobProvenance.fromJson(Map<String, dynamic> json) => _$JobProvenanceFromJson(json);

@override final  String sourceKey;
@override final  String sourceDisplayName;
@override final  String canonicalUrl;
@override final  String firstSeenAt;
@override final  String lastSeenAt;

/// Create a copy of JobProvenance
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$JobProvenanceCopyWith<_JobProvenance> get copyWith => __$JobProvenanceCopyWithImpl<_JobProvenance>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$JobProvenanceToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _JobProvenance&&(identical(other.sourceKey, sourceKey) || other.sourceKey == sourceKey)&&(identical(other.sourceDisplayName, sourceDisplayName) || other.sourceDisplayName == sourceDisplayName)&&(identical(other.canonicalUrl, canonicalUrl) || other.canonicalUrl == canonicalUrl)&&(identical(other.firstSeenAt, firstSeenAt) || other.firstSeenAt == firstSeenAt)&&(identical(other.lastSeenAt, lastSeenAt) || other.lastSeenAt == lastSeenAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,sourceKey,sourceDisplayName,canonicalUrl,firstSeenAt,lastSeenAt);
}

@override
String toString() {
    return 'JobProvenance(sourceKey: $sourceKey, sourceDisplayName: $sourceDisplayName, canonicalUrl: $canonicalUrl, firstSeenAt: $firstSeenAt, lastSeenAt: $lastSeenAt)';
}


}

/// @nodoc
abstract mixin class _$JobProvenanceCopyWith<$Res> implements $JobProvenanceCopyWith<$Res> {
  factory _$JobProvenanceCopyWith(_JobProvenance value, $Res Function(_JobProvenance) _then) = __$JobProvenanceCopyWithImpl;
@override @useResult
$Res call({
 String sourceKey, String sourceDisplayName, String canonicalUrl, String firstSeenAt, String lastSeenAt
});




}
/// @nodoc
class __$JobProvenanceCopyWithImpl<$Res>
    implements _$JobProvenanceCopyWith<$Res> {
  __$JobProvenanceCopyWithImpl(this._self, this._then);

  final _JobProvenance _self;
  final $Res Function(_JobProvenance) _then;

/// Create a copy of JobProvenance
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? sourceKey = null,Object? sourceDisplayName = null,Object? canonicalUrl = null,Object? firstSeenAt = null,Object? lastSeenAt = null,}) {
  return _then(_JobProvenance(
sourceKey: null == sourceKey ? _self.sourceKey : sourceKey // ignore: cast_nullable_to_non_nullable
as String,sourceDisplayName: null == sourceDisplayName ? _self.sourceDisplayName : sourceDisplayName // ignore: cast_nullable_to_non_nullable
as String,canonicalUrl: null == canonicalUrl ? _self.canonicalUrl : canonicalUrl // ignore: cast_nullable_to_non_nullable
as String,firstSeenAt: null == firstSeenAt ? _self.firstSeenAt : firstSeenAt // ignore: cast_nullable_to_non_nullable
as String,lastSeenAt: null == lastSeenAt ? _self.lastSeenAt : lastSeenAt // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$JobCardSummary {

 String get id; String get title; String get company; String get location;@JsonKey(unknownEnumValue: ContractWorkMode.unknown) ContractWorkMode get workMode; String? get salaryText; String? get employmentType; String? get validThrough;@JsonKey(unknownEnumValue: ContractJobStatus.unknown) ContractJobStatus get status; bool get isSaved; String? get savedAt; JobMatchBadgeSummary? get matchSummary; JobProvenance get provenance;
/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$JobCardSummaryCopyWith<JobCardSummary> get copyWith => _$JobCardSummaryCopyWithImpl<JobCardSummary>(this as JobCardSummary, _$identity);

  /// Serializes this JobCardSummary to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as JobCardSummary;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is JobCardSummary&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.company, _this.company) || other.company == _this.company)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.workMode, _this.workMode) || other.workMode == _this.workMode)&&(identical(other.salaryText, _this.salaryText) || other.salaryText == _this.salaryText)&&(identical(other.employmentType, _this.employmentType) || other.employmentType == _this.employmentType)&&(identical(other.validThrough, _this.validThrough) || other.validThrough == _this.validThrough)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.isSaved, _this.isSaved) || other.isSaved == _this.isSaved)&&(identical(other.savedAt, _this.savedAt) || other.savedAt == _this.savedAt)&&(identical(other.matchSummary, _this.matchSummary) || other.matchSummary == _this.matchSummary)&&(identical(other.provenance, _this.provenance) || other.provenance == _this.provenance));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as JobCardSummary;
  return Object.hash(runtimeType,_this.id,_this.title,_this.company,_this.location,_this.workMode,_this.salaryText,_this.employmentType,_this.validThrough,_this.status,_this.isSaved,_this.savedAt,_this.matchSummary,_this.provenance);
}

@override
String toString() {
  final _this = this as JobCardSummary;
  return 'JobCardSummary(id: ${_this.id}, title: ${_this.title}, company: ${_this.company}, location: ${_this.location}, workMode: ${_this.workMode}, salaryText: ${_this.salaryText}, employmentType: ${_this.employmentType}, validThrough: ${_this.validThrough}, status: ${_this.status}, isSaved: ${_this.isSaved}, savedAt: ${_this.savedAt}, matchSummary: ${_this.matchSummary}, provenance: ${_this.provenance})';
}


}

/// @nodoc
abstract mixin class $JobCardSummaryCopyWith<$Res>  {
  factory $JobCardSummaryCopyWith(JobCardSummary value, $Res Function(JobCardSummary) _then) = _$JobCardSummaryCopyWithImpl;
@useResult
$Res call({
 String id, String title, String company, String location,@JsonKey(unknownEnumValue: ContractWorkMode.unknown) ContractWorkMode workMode, String? salaryText, String? employmentType, String? validThrough,@JsonKey(unknownEnumValue: ContractJobStatus.unknown) ContractJobStatus status, bool isSaved, String? savedAt, JobMatchBadgeSummary? matchSummary, JobProvenance provenance
});


$JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary;$JobProvenanceCopyWith<$Res> get provenance;

}
/// @nodoc
class _$JobCardSummaryCopyWithImpl<$Res>
    implements $JobCardSummaryCopyWith<$Res> {
  _$JobCardSummaryCopyWithImpl(this._self, this._then);

  final JobCardSummary _self;
  final $Res Function(JobCardSummary) _then;

/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? title = null,Object? company = null,Object? location = null,Object? workMode = null,Object? salaryText = freezed,Object? employmentType = freezed,Object? validThrough = freezed,Object? status = null,Object? isSaved = null,Object? savedAt = freezed,Object? matchSummary = freezed,Object? provenance = null,}) {
  return _then(JobCardSummary(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,company: null == company ? _self.company : company // ignore: cast_nullable_to_non_nullable
as String,location: null == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String,workMode: null == workMode ? _self.workMode : workMode // ignore: cast_nullable_to_non_nullable
as ContractWorkMode,salaryText: freezed == salaryText ? _self.salaryText : salaryText // ignore: cast_nullable_to_non_nullable
as String?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as String?,validThrough: freezed == validThrough ? _self.validThrough : validThrough // ignore: cast_nullable_to_non_nullable
as String?,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ContractJobStatus,isSaved: null == isSaved ? _self.isSaved : isSaved // ignore: cast_nullable_to_non_nullable
as bool,savedAt: freezed == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as String?,matchSummary: freezed == matchSummary ? _self.matchSummary : matchSummary // ignore: cast_nullable_to_non_nullable
as JobMatchBadgeSummary?,provenance: null == provenance ? _self.provenance : provenance // ignore: cast_nullable_to_non_nullable
as JobProvenance,
  ));
}
/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary {
    if (_self.matchSummary == null) {
    return null;
  }

  return $JobMatchBadgeSummaryCopyWith<$Res>(_self.matchSummary!, (value) {
    return _then(_self.copyWith(matchSummary: value));
  });
}/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobProvenanceCopyWith<$Res> get provenance {
  
  return $JobProvenanceCopyWith<$Res>(_self.provenance, (value) {
    return _then(_self.copyWith(provenance: value));
  });
}
}


/// Adds pattern-matching-related methods to [JobCardSummary].
extension JobCardSummaryPatterns on JobCardSummary {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _JobCardSummary value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _JobCardSummary() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _JobCardSummary value)  $default,){
final _that = this;
switch (_that) {
case _JobCardSummary():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _JobCardSummary value)?  $default,){
final _that = this;
switch (_that) {
case _JobCardSummary() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String title,  String company,  String location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  ContractWorkMode workMode,  String? salaryText,  String? employmentType,  String? validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown)  ContractJobStatus status,  bool isSaved,  String? savedAt,  JobMatchBadgeSummary? matchSummary,  JobProvenance provenance)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _JobCardSummary() when $default != null:
return $default(_that.id,_that.title,_that.company,_that.location,_that.workMode,_that.salaryText,_that.employmentType,_that.validThrough,_that.status,_that.isSaved,_that.savedAt,_that.matchSummary,_that.provenance);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String title,  String company,  String location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  ContractWorkMode workMode,  String? salaryText,  String? employmentType,  String? validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown)  ContractJobStatus status,  bool isSaved,  String? savedAt,  JobMatchBadgeSummary? matchSummary,  JobProvenance provenance)  $default,) {final _that = this;
switch (_that) {
case _JobCardSummary():
return $default(_that.id,_that.title,_that.company,_that.location,_that.workMode,_that.salaryText,_that.employmentType,_that.validThrough,_that.status,_that.isSaved,_that.savedAt,_that.matchSummary,_that.provenance);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String title,  String company,  String location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  ContractWorkMode workMode,  String? salaryText,  String? employmentType,  String? validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown)  ContractJobStatus status,  bool isSaved,  String? savedAt,  JobMatchBadgeSummary? matchSummary,  JobProvenance provenance)?  $default,) {final _that = this;
switch (_that) {
case _JobCardSummary() when $default != null:
return $default(_that.id,_that.title,_that.company,_that.location,_that.workMode,_that.salaryText,_that.employmentType,_that.validThrough,_that.status,_that.isSaved,_that.savedAt,_that.matchSummary,_that.provenance);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _JobCardSummary implements JobCardSummary {
  const _JobCardSummary({required this.id, required this.title, required this.company, required this.location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown) required this.workMode, this.salaryText, this.employmentType, this.validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown) required this.status, required this.isSaved, this.savedAt, this.matchSummary, required this.provenance});
  factory _JobCardSummary.fromJson(Map<String, dynamic> json) => _$JobCardSummaryFromJson(json);

@override final  String id;
@override final  String title;
@override final  String company;
@override final  String location;
@override@JsonKey(unknownEnumValue: ContractWorkMode.unknown) final  ContractWorkMode workMode;
@override final  String? salaryText;
@override final  String? employmentType;
@override final  String? validThrough;
@override@JsonKey(unknownEnumValue: ContractJobStatus.unknown) final  ContractJobStatus status;
@override final  bool isSaved;
@override final  String? savedAt;
@override final  JobMatchBadgeSummary? matchSummary;
@override final  JobProvenance provenance;

/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$JobCardSummaryCopyWith<_JobCardSummary> get copyWith => __$JobCardSummaryCopyWithImpl<_JobCardSummary>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$JobCardSummaryToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _JobCardSummary&&(identical(other.id, id) || other.id == id)&&(identical(other.title, title) || other.title == title)&&(identical(other.company, company) || other.company == company)&&(identical(other.location, location) || other.location == location)&&(identical(other.workMode, workMode) || other.workMode == workMode)&&(identical(other.salaryText, salaryText) || other.salaryText == salaryText)&&(identical(other.employmentType, employmentType) || other.employmentType == employmentType)&&(identical(other.validThrough, validThrough) || other.validThrough == validThrough)&&(identical(other.status, status) || other.status == status)&&(identical(other.isSaved, isSaved) || other.isSaved == isSaved)&&(identical(other.savedAt, savedAt) || other.savedAt == savedAt)&&(identical(other.matchSummary, matchSummary) || other.matchSummary == matchSummary)&&(identical(other.provenance, provenance) || other.provenance == provenance));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,title,company,location,workMode,salaryText,employmentType,validThrough,status,isSaved,savedAt,matchSummary,provenance);
}

@override
String toString() {
    return 'JobCardSummary(id: $id, title: $title, company: $company, location: $location, workMode: $workMode, salaryText: $salaryText, employmentType: $employmentType, validThrough: $validThrough, status: $status, isSaved: $isSaved, savedAt: $savedAt, matchSummary: $matchSummary, provenance: $provenance)';
}


}

/// @nodoc
abstract mixin class _$JobCardSummaryCopyWith<$Res> implements $JobCardSummaryCopyWith<$Res> {
  factory _$JobCardSummaryCopyWith(_JobCardSummary value, $Res Function(_JobCardSummary) _then) = __$JobCardSummaryCopyWithImpl;
@override @useResult
$Res call({
 String id, String title, String company, String location,@JsonKey(unknownEnumValue: ContractWorkMode.unknown) ContractWorkMode workMode, String? salaryText, String? employmentType, String? validThrough,@JsonKey(unknownEnumValue: ContractJobStatus.unknown) ContractJobStatus status, bool isSaved, String? savedAt, JobMatchBadgeSummary? matchSummary, JobProvenance provenance
});


@override $JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary;@override $JobProvenanceCopyWith<$Res> get provenance;

}
/// @nodoc
class __$JobCardSummaryCopyWithImpl<$Res>
    implements _$JobCardSummaryCopyWith<$Res> {
  __$JobCardSummaryCopyWithImpl(this._self, this._then);

  final _JobCardSummary _self;
  final $Res Function(_JobCardSummary) _then;

/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? title = null,Object? company = null,Object? location = null,Object? workMode = null,Object? salaryText = freezed,Object? employmentType = freezed,Object? validThrough = freezed,Object? status = null,Object? isSaved = null,Object? savedAt = freezed,Object? matchSummary = freezed,Object? provenance = null,}) {
  return _then(_JobCardSummary(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,company: null == company ? _self.company : company // ignore: cast_nullable_to_non_nullable
as String,location: null == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String,workMode: null == workMode ? _self.workMode : workMode // ignore: cast_nullable_to_non_nullable
as ContractWorkMode,salaryText: freezed == salaryText ? _self.salaryText : salaryText // ignore: cast_nullable_to_non_nullable
as String?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as String?,validThrough: freezed == validThrough ? _self.validThrough : validThrough // ignore: cast_nullable_to_non_nullable
as String?,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ContractJobStatus,isSaved: null == isSaved ? _self.isSaved : isSaved // ignore: cast_nullable_to_non_nullable
as bool,savedAt: freezed == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as String?,matchSummary: freezed == matchSummary ? _self.matchSummary : matchSummary // ignore: cast_nullable_to_non_nullable
as JobMatchBadgeSummary?,provenance: null == provenance ? _self.provenance : provenance // ignore: cast_nullable_to_non_nullable
as JobProvenance,
  ));
}

/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary {
    if (_self.matchSummary == null) {
    return null;
  }

  return $JobMatchBadgeSummaryCopyWith<$Res>(_self.matchSummary!, (value) {
    return _then(_self.copyWith(matchSummary: value));
  });
}/// Create a copy of JobCardSummary
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobProvenanceCopyWith<$Res> get provenance {
  
  return $JobProvenanceCopyWith<$Res>(_self.provenance, (value) {
    return _then(_self.copyWith(provenance: value));
  });
}
}


/// @nodoc
mixin _$JobDetailView {

 String get id; String get title; String get company; String get location;@JsonKey(unknownEnumValue: ContractWorkMode.unknown) ContractWorkMode get workMode; String? get salaryText; String? get employmentType; String? get validThrough;@JsonKey(unknownEnumValue: ContractJobStatus.unknown) ContractJobStatus get status; bool get isSaved; String? get savedAt; JobMatchBadgeSummary? get matchSummary; JobProvenance get provenance; String? get postedAt; String get description;
/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$JobDetailViewCopyWith<JobDetailView> get copyWith => _$JobDetailViewCopyWithImpl<JobDetailView>(this as JobDetailView, _$identity);

  /// Serializes this JobDetailView to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as JobDetailView;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is JobDetailView&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.company, _this.company) || other.company == _this.company)&&(identical(other.location, _this.location) || other.location == _this.location)&&(identical(other.workMode, _this.workMode) || other.workMode == _this.workMode)&&(identical(other.salaryText, _this.salaryText) || other.salaryText == _this.salaryText)&&(identical(other.employmentType, _this.employmentType) || other.employmentType == _this.employmentType)&&(identical(other.validThrough, _this.validThrough) || other.validThrough == _this.validThrough)&&(identical(other.status, _this.status) || other.status == _this.status)&&(identical(other.isSaved, _this.isSaved) || other.isSaved == _this.isSaved)&&(identical(other.savedAt, _this.savedAt) || other.savedAt == _this.savedAt)&&(identical(other.matchSummary, _this.matchSummary) || other.matchSummary == _this.matchSummary)&&(identical(other.provenance, _this.provenance) || other.provenance == _this.provenance)&&(identical(other.postedAt, _this.postedAt) || other.postedAt == _this.postedAt)&&(identical(other.description, _this.description) || other.description == _this.description));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as JobDetailView;
  return Object.hash(runtimeType,_this.id,_this.title,_this.company,_this.location,_this.workMode,_this.salaryText,_this.employmentType,_this.validThrough,_this.status,_this.isSaved,_this.savedAt,_this.matchSummary,_this.provenance,_this.postedAt,_this.description);
}

@override
String toString() {
  final _this = this as JobDetailView;
  return 'JobDetailView(id: ${_this.id}, title: ${_this.title}, company: ${_this.company}, location: ${_this.location}, workMode: ${_this.workMode}, salaryText: ${_this.salaryText}, employmentType: ${_this.employmentType}, validThrough: ${_this.validThrough}, status: ${_this.status}, isSaved: ${_this.isSaved}, savedAt: ${_this.savedAt}, matchSummary: ${_this.matchSummary}, provenance: ${_this.provenance}, postedAt: ${_this.postedAt}, description: ${_this.description})';
}


}

/// @nodoc
abstract mixin class $JobDetailViewCopyWith<$Res>  {
  factory $JobDetailViewCopyWith(JobDetailView value, $Res Function(JobDetailView) _then) = _$JobDetailViewCopyWithImpl;
@useResult
$Res call({
 String id, String title, String company, String location,@JsonKey(unknownEnumValue: ContractWorkMode.unknown) ContractWorkMode workMode, String? salaryText, String? employmentType, String? validThrough,@JsonKey(unknownEnumValue: ContractJobStatus.unknown) ContractJobStatus status, bool isSaved, String? savedAt, JobMatchBadgeSummary? matchSummary, JobProvenance provenance, String? postedAt, String description
});


$JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary;$JobProvenanceCopyWith<$Res> get provenance;

}
/// @nodoc
class _$JobDetailViewCopyWithImpl<$Res>
    implements $JobDetailViewCopyWith<$Res> {
  _$JobDetailViewCopyWithImpl(this._self, this._then);

  final JobDetailView _self;
  final $Res Function(JobDetailView) _then;

/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? title = null,Object? company = null,Object? location = null,Object? workMode = null,Object? salaryText = freezed,Object? employmentType = freezed,Object? validThrough = freezed,Object? status = null,Object? isSaved = null,Object? savedAt = freezed,Object? matchSummary = freezed,Object? provenance = null,Object? postedAt = freezed,Object? description = null,}) {
  return _then(JobDetailView(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,company: null == company ? _self.company : company // ignore: cast_nullable_to_non_nullable
as String,location: null == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String,workMode: null == workMode ? _self.workMode : workMode // ignore: cast_nullable_to_non_nullable
as ContractWorkMode,salaryText: freezed == salaryText ? _self.salaryText : salaryText // ignore: cast_nullable_to_non_nullable
as String?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as String?,validThrough: freezed == validThrough ? _self.validThrough : validThrough // ignore: cast_nullable_to_non_nullable
as String?,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ContractJobStatus,isSaved: null == isSaved ? _self.isSaved : isSaved // ignore: cast_nullable_to_non_nullable
as bool,savedAt: freezed == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as String?,matchSummary: freezed == matchSummary ? _self.matchSummary : matchSummary // ignore: cast_nullable_to_non_nullable
as JobMatchBadgeSummary?,provenance: null == provenance ? _self.provenance : provenance // ignore: cast_nullable_to_non_nullable
as JobProvenance,postedAt: freezed == postedAt ? _self.postedAt : postedAt // ignore: cast_nullable_to_non_nullable
as String?,description: null == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String,
  ));
}
/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary {
    if (_self.matchSummary == null) {
    return null;
  }

  return $JobMatchBadgeSummaryCopyWith<$Res>(_self.matchSummary!, (value) {
    return _then(_self.copyWith(matchSummary: value));
  });
}/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobProvenanceCopyWith<$Res> get provenance {
  
  return $JobProvenanceCopyWith<$Res>(_self.provenance, (value) {
    return _then(_self.copyWith(provenance: value));
  });
}
}


/// Adds pattern-matching-related methods to [JobDetailView].
extension JobDetailViewPatterns on JobDetailView {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _JobDetailView value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _JobDetailView() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _JobDetailView value)  $default,){
final _that = this;
switch (_that) {
case _JobDetailView():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _JobDetailView value)?  $default,){
final _that = this;
switch (_that) {
case _JobDetailView() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String title,  String company,  String location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  ContractWorkMode workMode,  String? salaryText,  String? employmentType,  String? validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown)  ContractJobStatus status,  bool isSaved,  String? savedAt,  JobMatchBadgeSummary? matchSummary,  JobProvenance provenance,  String? postedAt,  String description)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _JobDetailView() when $default != null:
return $default(_that.id,_that.title,_that.company,_that.location,_that.workMode,_that.salaryText,_that.employmentType,_that.validThrough,_that.status,_that.isSaved,_that.savedAt,_that.matchSummary,_that.provenance,_that.postedAt,_that.description);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String title,  String company,  String location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  ContractWorkMode workMode,  String? salaryText,  String? employmentType,  String? validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown)  ContractJobStatus status,  bool isSaved,  String? savedAt,  JobMatchBadgeSummary? matchSummary,  JobProvenance provenance,  String? postedAt,  String description)  $default,) {final _that = this;
switch (_that) {
case _JobDetailView():
return $default(_that.id,_that.title,_that.company,_that.location,_that.workMode,_that.salaryText,_that.employmentType,_that.validThrough,_that.status,_that.isSaved,_that.savedAt,_that.matchSummary,_that.provenance,_that.postedAt,_that.description);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String title,  String company,  String location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown)  ContractWorkMode workMode,  String? salaryText,  String? employmentType,  String? validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown)  ContractJobStatus status,  bool isSaved,  String? savedAt,  JobMatchBadgeSummary? matchSummary,  JobProvenance provenance,  String? postedAt,  String description)?  $default,) {final _that = this;
switch (_that) {
case _JobDetailView() when $default != null:
return $default(_that.id,_that.title,_that.company,_that.location,_that.workMode,_that.salaryText,_that.employmentType,_that.validThrough,_that.status,_that.isSaved,_that.savedAt,_that.matchSummary,_that.provenance,_that.postedAt,_that.description);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _JobDetailView implements JobDetailView {
  const _JobDetailView({required this.id, required this.title, required this.company, required this.location, @JsonKey(unknownEnumValue: ContractWorkMode.unknown) required this.workMode, this.salaryText, this.employmentType, this.validThrough, @JsonKey(unknownEnumValue: ContractJobStatus.unknown) required this.status, required this.isSaved, this.savedAt, this.matchSummary, required this.provenance, this.postedAt, required this.description});
  factory _JobDetailView.fromJson(Map<String, dynamic> json) => _$JobDetailViewFromJson(json);

@override final  String id;
@override final  String title;
@override final  String company;
@override final  String location;
@override@JsonKey(unknownEnumValue: ContractWorkMode.unknown) final  ContractWorkMode workMode;
@override final  String? salaryText;
@override final  String? employmentType;
@override final  String? validThrough;
@override@JsonKey(unknownEnumValue: ContractJobStatus.unknown) final  ContractJobStatus status;
@override final  bool isSaved;
@override final  String? savedAt;
@override final  JobMatchBadgeSummary? matchSummary;
@override final  JobProvenance provenance;
@override final  String? postedAt;
@override final  String description;

/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$JobDetailViewCopyWith<_JobDetailView> get copyWith => __$JobDetailViewCopyWithImpl<_JobDetailView>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$JobDetailViewToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _JobDetailView&&(identical(other.id, id) || other.id == id)&&(identical(other.title, title) || other.title == title)&&(identical(other.company, company) || other.company == company)&&(identical(other.location, location) || other.location == location)&&(identical(other.workMode, workMode) || other.workMode == workMode)&&(identical(other.salaryText, salaryText) || other.salaryText == salaryText)&&(identical(other.employmentType, employmentType) || other.employmentType == employmentType)&&(identical(other.validThrough, validThrough) || other.validThrough == validThrough)&&(identical(other.status, status) || other.status == status)&&(identical(other.isSaved, isSaved) || other.isSaved == isSaved)&&(identical(other.savedAt, savedAt) || other.savedAt == savedAt)&&(identical(other.matchSummary, matchSummary) || other.matchSummary == matchSummary)&&(identical(other.provenance, provenance) || other.provenance == provenance)&&(identical(other.postedAt, postedAt) || other.postedAt == postedAt)&&(identical(other.description, description) || other.description == description));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,title,company,location,workMode,salaryText,employmentType,validThrough,status,isSaved,savedAt,matchSummary,provenance,postedAt,description);
}

@override
String toString() {
    return 'JobDetailView(id: $id, title: $title, company: $company, location: $location, workMode: $workMode, salaryText: $salaryText, employmentType: $employmentType, validThrough: $validThrough, status: $status, isSaved: $isSaved, savedAt: $savedAt, matchSummary: $matchSummary, provenance: $provenance, postedAt: $postedAt, description: $description)';
}


}

/// @nodoc
abstract mixin class _$JobDetailViewCopyWith<$Res> implements $JobDetailViewCopyWith<$Res> {
  factory _$JobDetailViewCopyWith(_JobDetailView value, $Res Function(_JobDetailView) _then) = __$JobDetailViewCopyWithImpl;
@override @useResult
$Res call({
 String id, String title, String company, String location,@JsonKey(unknownEnumValue: ContractWorkMode.unknown) ContractWorkMode workMode, String? salaryText, String? employmentType, String? validThrough,@JsonKey(unknownEnumValue: ContractJobStatus.unknown) ContractJobStatus status, bool isSaved, String? savedAt, JobMatchBadgeSummary? matchSummary, JobProvenance provenance, String? postedAt, String description
});


@override $JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary;@override $JobProvenanceCopyWith<$Res> get provenance;

}
/// @nodoc
class __$JobDetailViewCopyWithImpl<$Res>
    implements _$JobDetailViewCopyWith<$Res> {
  __$JobDetailViewCopyWithImpl(this._self, this._then);

  final _JobDetailView _self;
  final $Res Function(_JobDetailView) _then;

/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? title = null,Object? company = null,Object? location = null,Object? workMode = null,Object? salaryText = freezed,Object? employmentType = freezed,Object? validThrough = freezed,Object? status = null,Object? isSaved = null,Object? savedAt = freezed,Object? matchSummary = freezed,Object? provenance = null,Object? postedAt = freezed,Object? description = null,}) {
  return _then(_JobDetailView(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,company: null == company ? _self.company : company // ignore: cast_nullable_to_non_nullable
as String,location: null == location ? _self.location : location // ignore: cast_nullable_to_non_nullable
as String,workMode: null == workMode ? _self.workMode : workMode // ignore: cast_nullable_to_non_nullable
as ContractWorkMode,salaryText: freezed == salaryText ? _self.salaryText : salaryText // ignore: cast_nullable_to_non_nullable
as String?,employmentType: freezed == employmentType ? _self.employmentType : employmentType // ignore: cast_nullable_to_non_nullable
as String?,validThrough: freezed == validThrough ? _self.validThrough : validThrough // ignore: cast_nullable_to_non_nullable
as String?,status: null == status ? _self.status : status // ignore: cast_nullable_to_non_nullable
as ContractJobStatus,isSaved: null == isSaved ? _self.isSaved : isSaved // ignore: cast_nullable_to_non_nullable
as bool,savedAt: freezed == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as String?,matchSummary: freezed == matchSummary ? _self.matchSummary : matchSummary // ignore: cast_nullable_to_non_nullable
as JobMatchBadgeSummary?,provenance: null == provenance ? _self.provenance : provenance // ignore: cast_nullable_to_non_nullable
as JobProvenance,postedAt: freezed == postedAt ? _self.postedAt : postedAt // ignore: cast_nullable_to_non_nullable
as String?,description: null == description ? _self.description : description // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobMatchBadgeSummaryCopyWith<$Res>? get matchSummary {
    if (_self.matchSummary == null) {
    return null;
  }

  return $JobMatchBadgeSummaryCopyWith<$Res>(_self.matchSummary!, (value) {
    return _then(_self.copyWith(matchSummary: value));
  });
}/// Create a copy of JobDetailView
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$JobProvenanceCopyWith<$Res> get provenance {
  
  return $JobProvenanceCopyWith<$Res>(_self.provenance, (value) {
    return _then(_self.copyWith(provenance: value));
  });
}
}


/// @nodoc
mixin _$JobsListResponse {

 List<JobCardSummary> get items; String? get nextCursor; int get totalCount;
/// Create a copy of JobsListResponse
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$JobsListResponseCopyWith<JobsListResponse> get copyWith => _$JobsListResponseCopyWithImpl<JobsListResponse>(this as JobsListResponse, _$identity);

  /// Serializes this JobsListResponse to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as JobsListResponse;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is JobsListResponse&&const DeepCollectionEquality().equals(other.items, _this.items)&&(identical(other.nextCursor, _this.nextCursor) || other.nextCursor == _this.nextCursor)&&(identical(other.totalCount, _this.totalCount) || other.totalCount == _this.totalCount));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as JobsListResponse;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.items),_this.nextCursor,_this.totalCount);
}

@override
String toString() {
  final _this = this as JobsListResponse;
  return 'JobsListResponse(items: ${_this.items}, nextCursor: ${_this.nextCursor}, totalCount: ${_this.totalCount})';
}


}

/// @nodoc
abstract mixin class $JobsListResponseCopyWith<$Res>  {
  factory $JobsListResponseCopyWith(JobsListResponse value, $Res Function(JobsListResponse) _then) = _$JobsListResponseCopyWithImpl;
@useResult
$Res call({
 List<JobCardSummary> items, String? nextCursor, int totalCount
});




}
/// @nodoc
class _$JobsListResponseCopyWithImpl<$Res>
    implements $JobsListResponseCopyWith<$Res> {
  _$JobsListResponseCopyWithImpl(this._self, this._then);

  final JobsListResponse _self;
  final $Res Function(JobsListResponse) _then;

/// Create a copy of JobsListResponse
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? items = null,Object? nextCursor = freezed,Object? totalCount = null,}) {
  return _then(JobsListResponse(
items: null == items ? _self.items : items // ignore: cast_nullable_to_non_nullable
as List<JobCardSummary>,nextCursor: freezed == nextCursor ? _self.nextCursor : nextCursor // ignore: cast_nullable_to_non_nullable
as String?,totalCount: null == totalCount ? _self.totalCount : totalCount // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [JobsListResponse].
extension JobsListResponsePatterns on JobsListResponse {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _JobsListResponse value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _JobsListResponse() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _JobsListResponse value)  $default,){
final _that = this;
switch (_that) {
case _JobsListResponse():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _JobsListResponse value)?  $default,){
final _that = this;
switch (_that) {
case _JobsListResponse() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<JobCardSummary> items,  String? nextCursor,  int totalCount)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _JobsListResponse() when $default != null:
return $default(_that.items,_that.nextCursor,_that.totalCount);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<JobCardSummary> items,  String? nextCursor,  int totalCount)  $default,) {final _that = this;
switch (_that) {
case _JobsListResponse():
return $default(_that.items,_that.nextCursor,_that.totalCount);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<JobCardSummary> items,  String? nextCursor,  int totalCount)?  $default,) {final _that = this;
switch (_that) {
case _JobsListResponse() when $default != null:
return $default(_that.items,_that.nextCursor,_that.totalCount);case _:
  return null;

}
}

}

/// @nodoc

@JsonSerializable(explicitToJson: true)
class _JobsListResponse implements JobsListResponse {
  const _JobsListResponse({required  List<JobCardSummary> items, this.nextCursor, required this.totalCount}): _items = items;
  factory _JobsListResponse.fromJson(Map<String, dynamic> json) => _$JobsListResponseFromJson(json);

 final  List<JobCardSummary> _items;
@override List<JobCardSummary> get items {
  if (_items is EqualUnmodifiableListView) return _items;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_items);
}

@override final  String? nextCursor;
@override final  int totalCount;

/// Create a copy of JobsListResponse
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$JobsListResponseCopyWith<_JobsListResponse> get copyWith => __$JobsListResponseCopyWithImpl<_JobsListResponse>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$JobsListResponseToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _JobsListResponse&&const DeepCollectionEquality().equals(other.items, _items)&&(identical(other.nextCursor, nextCursor) || other.nextCursor == nextCursor)&&(identical(other.totalCount, totalCount) || other.totalCount == totalCount));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_items),nextCursor,totalCount);
}

@override
String toString() {
    return 'JobsListResponse(items: $items, nextCursor: $nextCursor, totalCount: $totalCount)';
}


}

/// @nodoc
abstract mixin class _$JobsListResponseCopyWith<$Res> implements $JobsListResponseCopyWith<$Res> {
  factory _$JobsListResponseCopyWith(_JobsListResponse value, $Res Function(_JobsListResponse) _then) = __$JobsListResponseCopyWithImpl;
@override @useResult
$Res call({
 List<JobCardSummary> items, String? nextCursor, int totalCount
});




}
/// @nodoc
class __$JobsListResponseCopyWithImpl<$Res>
    implements _$JobsListResponseCopyWith<$Res> {
  __$JobsListResponseCopyWithImpl(this._self, this._then);

  final _JobsListResponse _self;
  final $Res Function(_JobsListResponse) _then;

/// Create a copy of JobsListResponse
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? items = null,Object? nextCursor = freezed,Object? totalCount = null,}) {
  return _then(_JobsListResponse(
items: null == items ? _self._items : items // ignore: cast_nullable_to_non_nullable
as List<JobCardSummary>,nextCursor: freezed == nextCursor ? _self.nextCursor : nextCursor // ignore: cast_nullable_to_non_nullable
as String?,totalCount: null == totalCount ? _self.totalCount : totalCount // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}


/// @nodoc
mixin _$SavedJobMutationResponse {

 String get jobId; bool get isSaved; String? get savedAt;
/// Create a copy of SavedJobMutationResponse
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$SavedJobMutationResponseCopyWith<SavedJobMutationResponse> get copyWith => _$SavedJobMutationResponseCopyWithImpl<SavedJobMutationResponse>(this as SavedJobMutationResponse, _$identity);

  /// Serializes this SavedJobMutationResponse to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as SavedJobMutationResponse;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is SavedJobMutationResponse&&(identical(other.jobId, _this.jobId) || other.jobId == _this.jobId)&&(identical(other.isSaved, _this.isSaved) || other.isSaved == _this.isSaved)&&(identical(other.savedAt, _this.savedAt) || other.savedAt == _this.savedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as SavedJobMutationResponse;
  return Object.hash(runtimeType,_this.jobId,_this.isSaved,_this.savedAt);
}

@override
String toString() {
  final _this = this as SavedJobMutationResponse;
  return 'SavedJobMutationResponse(jobId: ${_this.jobId}, isSaved: ${_this.isSaved}, savedAt: ${_this.savedAt})';
}


}

/// @nodoc
abstract mixin class $SavedJobMutationResponseCopyWith<$Res>  {
  factory $SavedJobMutationResponseCopyWith(SavedJobMutationResponse value, $Res Function(SavedJobMutationResponse) _then) = _$SavedJobMutationResponseCopyWithImpl;
@useResult
$Res call({
 String jobId, bool isSaved, String? savedAt
});




}
/// @nodoc
class _$SavedJobMutationResponseCopyWithImpl<$Res>
    implements $SavedJobMutationResponseCopyWith<$Res> {
  _$SavedJobMutationResponseCopyWithImpl(this._self, this._then);

  final SavedJobMutationResponse _self;
  final $Res Function(SavedJobMutationResponse) _then;

/// Create a copy of SavedJobMutationResponse
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? jobId = null,Object? isSaved = null,Object? savedAt = freezed,}) {
  return _then(SavedJobMutationResponse(
jobId: null == jobId ? _self.jobId : jobId // ignore: cast_nullable_to_non_nullable
as String,isSaved: null == isSaved ? _self.isSaved : isSaved // ignore: cast_nullable_to_non_nullable
as bool,savedAt: freezed == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [SavedJobMutationResponse].
extension SavedJobMutationResponsePatterns on SavedJobMutationResponse {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _SavedJobMutationResponse value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _SavedJobMutationResponse() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _SavedJobMutationResponse value)  $default,){
final _that = this;
switch (_that) {
case _SavedJobMutationResponse():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _SavedJobMutationResponse value)?  $default,){
final _that = this;
switch (_that) {
case _SavedJobMutationResponse() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String jobId,  bool isSaved,  String? savedAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _SavedJobMutationResponse() when $default != null:
return $default(_that.jobId,_that.isSaved,_that.savedAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String jobId,  bool isSaved,  String? savedAt)  $default,) {final _that = this;
switch (_that) {
case _SavedJobMutationResponse():
return $default(_that.jobId,_that.isSaved,_that.savedAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String jobId,  bool isSaved,  String? savedAt)?  $default,) {final _that = this;
switch (_that) {
case _SavedJobMutationResponse() when $default != null:
return $default(_that.jobId,_that.isSaved,_that.savedAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _SavedJobMutationResponse implements SavedJobMutationResponse {
  const _SavedJobMutationResponse({required this.jobId, required this.isSaved, this.savedAt});
  factory _SavedJobMutationResponse.fromJson(Map<String, dynamic> json) => _$SavedJobMutationResponseFromJson(json);

@override final  String jobId;
@override final  bool isSaved;
@override final  String? savedAt;

/// Create a copy of SavedJobMutationResponse
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$SavedJobMutationResponseCopyWith<_SavedJobMutationResponse> get copyWith => __$SavedJobMutationResponseCopyWithImpl<_SavedJobMutationResponse>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$SavedJobMutationResponseToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _SavedJobMutationResponse&&(identical(other.jobId, jobId) || other.jobId == jobId)&&(identical(other.isSaved, isSaved) || other.isSaved == isSaved)&&(identical(other.savedAt, savedAt) || other.savedAt == savedAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,jobId,isSaved,savedAt);
}

@override
String toString() {
    return 'SavedJobMutationResponse(jobId: $jobId, isSaved: $isSaved, savedAt: $savedAt)';
}


}

/// @nodoc
abstract mixin class _$SavedJobMutationResponseCopyWith<$Res> implements $SavedJobMutationResponseCopyWith<$Res> {
  factory _$SavedJobMutationResponseCopyWith(_SavedJobMutationResponse value, $Res Function(_SavedJobMutationResponse) _then) = __$SavedJobMutationResponseCopyWithImpl;
@override @useResult
$Res call({
 String jobId, bool isSaved, String? savedAt
});




}
/// @nodoc
class __$SavedJobMutationResponseCopyWithImpl<$Res>
    implements _$SavedJobMutationResponseCopyWith<$Res> {
  __$SavedJobMutationResponseCopyWithImpl(this._self, this._then);

  final _SavedJobMutationResponse _self;
  final $Res Function(_SavedJobMutationResponse) _then;

/// Create a copy of SavedJobMutationResponse
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? jobId = null,Object? isSaved = null,Object? savedAt = freezed,}) {
  return _then(_SavedJobMutationResponse(
jobId: null == jobId ? _self.jobId : jobId // ignore: cast_nullable_to_non_nullable
as String,isSaved: null == isSaved ? _self.isSaved : isSaved // ignore: cast_nullable_to_non_nullable
as bool,savedAt: freezed == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}

// dart format on
