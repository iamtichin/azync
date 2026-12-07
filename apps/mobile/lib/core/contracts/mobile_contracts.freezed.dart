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

// dart format on
